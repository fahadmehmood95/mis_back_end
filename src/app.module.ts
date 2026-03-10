import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { DistrictsModule } from './districts/districts.module';
import { PermissionsModule } from './permissions/permissions.module';
import { UserPermissionsModule } from './user-permissions/user-permissions.module';
import { DivisionModule } from './division/division.module';
import { SeederModule } from './seeder/seeder.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import * as dotenv from 'dotenv';
import { createDataSource } from './data-source';
import { RoutesModule } from './routes/routes.module';
import { RolePermisssionsModule } from './role-permisssions/role-permisssions.module';
import { TalukaModule } from './taluka/taluka.module';
import { UcModule } from './uc/uc.module';
import { SocketModule } from './socket/socket.module';
import { LoggerModule } from 'nestjs-pino';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { AdminModule } from './admin/admin.module';
import { VendorModule } from './vendor/vendor.module';
import { PmiModule } from './pmi/pmi.module';
import { MedicineModule } from './medicine/medicine.module';
import { ProcurementOrderModule } from './procurement_order/procurement-order.module';
import { VendorMedicineModule } from './vendor-medicines/vendor-medicine.module';
import { MedicineStoreModule } from './medicine-store/medicine-store.module';
import { ProcurementOrderQrCodeModule } from './procurement-order-qrcode/procurement-order-qrcode.module';
import { FacilityOrdersModule } from './facility-orders/facility-orders.module';
import { FacilityModule } from './facilities/facility.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

dotenv.config();
const dataSource = createDataSource();
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/api/uploads',
    }),
    TypeOrmModule.forRoot(dataSource.options),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV !== 'local' ? 'debug' : 'warn',
        transport:
          process.env.NODE_ENV !== 'local'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  translateTime: 'SYS:standard',
                  singleLine: true,
                  ignore: 'pid,hostname',
                },
              }
            : undefined,
        stream: require('fs').createWriteStream('logs/combined.log', {
          flags: 'a',
        }),
      },
    }),
    UsersModule,
    AuthModule,
    RolesModule,
    DistrictsModule,
    PermissionsModule,
    UserPermissionsModule,
    DivisionModule,
    SeederModule,
    RoutesModule,
    RolePermisssionsModule,
    TalukaModule,
    UcModule,
    SocketModule,
    AuditLogsModule,
    AdminModule,
    VendorModule,
    PmiModule,
    MedicineModule,
    ProcurementOrderModule,
    VendorMedicineModule,
    MedicineStoreModule,
    ProcurementOrderQrCodeModule,
    FacilityOrdersModule,
    FacilityModule,
  ],
  controllers: [],
  providers: [AppService],
})
export class AppModule {}
