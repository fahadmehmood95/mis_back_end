import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorService } from './vendor.service';
import { VendorController } from './vendor.controller';
import { MailModule } from 'src/common/mail/mail.module';
import { User } from '../users/entities/user.entity';
import { MisVendor } from './entities/vendor.entity';
import { MisVendorDocs } from './entities/vendorDocs.entity';
import { ServiceUtility } from 'src/common/utils/service-utils.common';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, MisVendor, MisVendorDocs]),
    MailModule,
  ],
  controllers: [VendorController],
  providers: [VendorService, ServiceUtility],
  exports: [VendorService],
})
export class VendorModule {}
