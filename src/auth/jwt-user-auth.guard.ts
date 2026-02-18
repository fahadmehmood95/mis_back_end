import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { ACCESS_TOKEN } from 'src/common/app.constants';
import { ExceptionUtility } from 'src/common/utils/helper.util';

@Injectable()
export class JwtUserAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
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
        relations: ['role'],
      });

      if (!user || user.access_token !== token) {
        throw new UnauthorizedException('Session expired or invalid.');
      }

      request.user = {
        ...payload,
        role: user.role?.name,
        districtId: user.district?.id,
      };

      return true;
    } catch (err) {
      throw ExceptionUtility.generateException(err, err.message);
    }
  }
}
