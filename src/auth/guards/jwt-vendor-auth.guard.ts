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
export class JwtVendorAuthGuard
  extends AuthGuard('jwt')
  implements CanActivate
{
  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw err || new UnauthorizedException(info?.message ?? 'Unauthorized');
    }
    return user;
  }

  async canActivate(context: ExecutionContext) {
    const ok = (await super.canActivate(context)) as boolean;
    if (!ok) return false;

    const req = context.switchToHttp().getRequest();
    const user = req.user;

    const role = user?.role ?? user?.role_name ?? user?.roleName;

    if (role !== RoleName.VENDOR && role !== RoleName.ADMIN) {
      throw new ForbiddenException('Vendor or Admin access only');
    }

    return true;
  }
}
