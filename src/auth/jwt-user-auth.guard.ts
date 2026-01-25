import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import * as pathToRegexp from 'path-to-regexp';
import { Reflector } from '@nestjs/core';
import { ACCESS_TOKEN } from 'src/common/app.constants';
import { ExceptionUtility } from 'src/common/utils/helper.util';

@Injectable()
export class JwtUserAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    const headerValue = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    const bearerToken = headerValue?.startsWith('Bearer ')
      ? headerValue.slice(7)
      : headerValue;
    const token = request.cookies?.[ACCESS_TOKEN] || bearerToken;

    if (!token) {
      throw new UnauthorizedException('Token is missing or expired');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
        relations: [
          'userPermissions',
          'userPermissions.permission',
          'facility',
          'facility.district',
          'role',
        ],
      });

      if (!user || user.access_token !== token) {
        throw new UnauthorizedException('Session expired or invalid.');
      }

      const flattenedPermissions = user.userPermissions.permission.payload;
      request.user = {
        ...payload,
        permissions: flattenedPermissions,
        role: user.role?.name,
        districtId: user.district?.id,
      };

      const method = request.method.toUpperCase();
      const handler = context.getHandler();
      const controller = context.getClass();

      const routePath = this.reflector.get<string[]>('path', handler) || '';
      const controllerPath =
        this.reflector.get<string[]>('path', controller) || '';
      const requestUrl = `/${controllerPath}/${routePath}`.replace(/\/+/g, '/');

      const matchedPermission = flattenedPermissions.find((perm) => {
        if (perm.method !== method) return false;

        const matcher = pathToRegexp.pathToRegexp(perm.route);
        return matcher.regexp.test(requestUrl);
      });

      const fullUrl = matchedPermission?.route ?? requestUrl;

      if (!matchedPermission) {
        throw new ForbiddenException(`Access denied to: ${method} ${fullUrl}`);
      }

      return true;
    } catch (err) {
      throw ExceptionUtility.generateException(err, err.message);
    }
  }
}
