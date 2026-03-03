import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorService } from './vendor.service';
import { VendorController } from './vendor.controller';
import { MailModule } from 'src/common/mail/mail.module';
import { User } from '../users/entities/user.entity';
import { VendorDetails } from './entities/vendor-details.entity';
import { VendorDocs } from './entities/vendor-docs.entity';
import { ServiceUtility } from 'src/common/utils/service-utils.common';
import { AuthModule } from 'src/auth/auth.module';
import { Role } from 'src/roles/entities/role.entity';
import { ProcurementOrderModule } from 'src/procurement_order/procurement-order.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, VendorDetails, VendorDocs, Role]),
    MailModule,
    AuthModule,
    ProcurementOrderModule,
  ],
  controllers: [VendorController],
  providers: [VendorService, ServiceUtility],
  exports: [VendorService],
})
export class VendorModule {}
