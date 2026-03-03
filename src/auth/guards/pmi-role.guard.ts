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
export class PmiRoleGuard extends AuthGuard('jwt') implements CanActivate {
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
    const role = req.user?.role;

    if (role !== RoleName.PMI && role !== RoleName.ADMIN) {
      throw new ForbiddenException('PM&I or Admin access only');
    }

    return true;
  }
}
