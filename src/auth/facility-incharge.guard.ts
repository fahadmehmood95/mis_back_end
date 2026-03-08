import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { RoleName } from 'src/common/enums/enums';

@Injectable()
export class FacilityInchargeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    const user = request.user as any;

    if (
      user?.role !== RoleName.FACILITY_INCHARGE &&
      user?.role !== RoleName.ADMIN
    ) {
      throw new ForbiddenException(
        'Access restricted to Facility Incharge only',
      );
    }

    return true;
  }
}
