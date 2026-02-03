import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RoleName } from '../../common/enums/enums';

@Injectable()
export class JwtPmiAuthGuard extends AuthGuard('jwt') implements CanActivate {
  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      console.log('JWT failed:', err?.message, info?.message || info);
      throw err || new UnauthorizedException(info?.message ?? 'Unauthorized');
    }
    return user;
  }

  async canActivate(context: ExecutionContext) {
    console.log('PMI guard hit');

    const ok = (await super.canActivate(context)) as boolean; // will call handleRequest
    if (!ok) return false;

    const req = context.switchToHttp().getRequest();
    const user = req.user;

    const role = user?.role ?? user?.role_name ?? user?.roleName;

    if (role !== RoleName.PMI) {
      throw new ForbiddenException('PMI access only');
    }

    return true;
  }
}
