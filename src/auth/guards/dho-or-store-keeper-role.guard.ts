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
export class DhoOrStoreKeeperRoleGuard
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
    const role = req.user?.role;

    if (
      role !== RoleName.DHO &&
      role !== RoleName.STORE_KEEPER &&
      role !== RoleName.ADMIN
    ) {
      throw new ForbiddenException('DHO, Store Keeper, or Admin access only');
    }

    return true;
  }
}
