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
export class VendorDhoStoreKeeperRoleGuard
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
      role !== RoleName.VENDOR &&
      role !== RoleName.STORE_KEEPER &&
      role !== RoleName.DHO &&
      role !== RoleName.ADMIN
    ) {
      throw new ForbiddenException(
        'Vendor, Store Keeper, DHO, or Admin access only',
      );
    }

    return true;
  }
}
