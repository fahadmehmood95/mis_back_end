import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Observable, tap } from 'rxjs';
import { AuditLog } from 'src/audit-logs/entities/audit-logs.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AuditLogsInterceptor implements NestInterceptor {
  constructor(
    @InjectRepository(AuditLog)
    private repo: Repository<AuditLog>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    try {
      const now = Date.now();
      const req = context.switchToHttp().getRequest();
      const user = req.user;
      const userRoutesToSkip = ['auth/login'];

      // if no user is found in request, skip logging, that's for unauthenticated routes
      // if if there route is in skip list, skip logging (to ignore routes with sensitive information)
      // skip logging for super-admin routes
      if (
        !user ||
        userRoutesToSkip.includes(req.originalUrl) ||
        req.originalUrl.includes('/super-admin/')
      ) {
        return next.handle();
      }

      return next.handle().pipe(
        tap(async () => {
          await this.repo.save({
            userId: user?.sub ?? null,
            facilityId: user?.facilityId ?? null,
            method: req.method,
            route: req.originalUrl,
            body: req.body,
            params: req.params,
            query: req.query,
            ip: req.ip || null,
            statusCode: context.switchToHttp().getResponse().statusCode,
            executionTimeMs: Date.now() - now,
          });
        }),
      );
    } catch (error) {
      console.error('Error in AuditInterceptor:', error);
      return next.handle();
    }
  }
}
