import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorService } from './vendor.service';
import { VendorController } from './vendor.controller';
import { MailModule } from 'src/common/mail/mail.module';
import { User } from '../users/entities/user.entity';
import { VendorDetails } from './entities/vendor-details.entity';
import { VendorDocs } from './entities/vendor-docs.entity';
import { ServiceUtility } from 'src/common/utils/service-utils.common';
import { JwtPmiOrAdminAuthGuard } from 'src/auth/guards/jwt-pmi-or-admin.guard';
import { AuthModule } from 'src/auth/auth.module';
import { Role } from 'src/roles/entities/role.entity';
import { ProcurementOrder } from 'src/procurement_order/entities/procurement-order.entity';
import { ProcurementOrderDetails } from 'src/procurement_order/entities/procurement-order-details.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      VendorDetails,
      VendorDocs,
      Role,
      ProcurementOrder,
      ProcurementOrderDetails,
    ]),
    MailModule,
    AuthModule,
  ],
  controllers: [VendorController],
  providers: [VendorService, ServiceUtility, JwtPmiOrAdminAuthGuard],
  exports: [VendorService],
})
export class VendorModule {}
