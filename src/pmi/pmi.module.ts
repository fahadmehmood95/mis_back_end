import { Module } from '@nestjs/common';
import { PmiController } from './pmi.controller';
import { VendorService } from '../vendor/vendor.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { MisVendor } from '../vendor/entities/vendor.entity';
import { MisVendorDocs } from '../vendor/entities/vendorDocs.entity';
import { VendorModule } from 'src/vendor/vendor.module';
import { MailModule } from 'src/common/mail/mail.module';
import { ServiceUtility } from 'src/common/utils/service-utils.common';

@Module({
  imports: [TypeOrmModule.forFeature([MisVendor]), VendorModule, MailModule],
  controllers: [PmiController],
  providers: [VendorService, ServiceUtility],
})
export class PmiModule {}
