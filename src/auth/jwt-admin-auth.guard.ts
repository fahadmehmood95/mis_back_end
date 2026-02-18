import {
  Injectable,
  UnauthorizedException,
  CanActivate,
  ExecutionContext,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { User } from 'src/users/entities/user.entity';
import { Repository } from 'typeorm';
import { ADMIN_ACCESS_TOKEN } from 'src/common/app.constants';
import { RoleName } from 'src/common/enums/enums';

@Injectable()
export class JwtAdminAuthGuard implements CanActivate {
  private readonly logger: Logger = new Logger(JwtAdminAuthGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const token = request.cookies[ADMIN_ACCESS_TOKEN];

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

      if (user?.role.name === RoleName.ADMIN) {
        return true;
      }

      throw new UnauthorizedException('Admin access only');
    } catch (err) {
      this.logger.error(`JWT verification failed: ${err.message}`);
      throw new UnauthorizedException('Invalid token');
    }
  }
}
