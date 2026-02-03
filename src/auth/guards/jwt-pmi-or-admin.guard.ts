import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtPmiAuthGuard } from './jwt-pmi-auth.guard';
import { JwtAdminAuthGuard } from '../jwt-admin-auth.guard';

@Injectable()
export class JwtPmiOrAdminAuthGuard implements CanActivate {
  constructor(
    private readonly pmiGuard: JwtPmiAuthGuard,
    private readonly adminGuard: JwtAdminAuthGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    let response = false;
    try {
      response = await this.pmiGuard.canActivate(context);
    } catch {
      response = await this.adminGuard.canActivate(context);
    }
    return response;
  }
}
