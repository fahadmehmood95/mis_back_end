import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtAdminAuthGuard } from './jwt-admin-auth.guard';
import { JwtUserAuthGuard } from './jwt-user-auth.guard';

@Injectable()
export class JwtOrAuthGuard implements CanActivate {
  constructor(
    private readonly adminGuard: JwtAdminAuthGuard,
    private readonly userGuard: JwtUserAuthGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    let response = false;
    try {
      response = await this.adminGuard.canActivate(context);
    } catch {
      response = await this.userGuard.canActivate(context);
    }
    return response;
  }
}
