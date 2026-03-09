import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { RoleName } from 'src/common/enums/enums';

const ALLOWED_ROLES = [RoleName.DHO, RoleName.STORE_KEEPER, RoleName.ADMIN];

@Injectable()
export class DhoStoreKeeperGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    const user = request.user as any;

    if (!ALLOWED_ROLES.includes(user?.role)) {
      throw new ForbiddenException(
        'Access restricted to DHO or Store Keeper only',
      );
    }

    return true;
  }
}
