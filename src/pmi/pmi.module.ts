import { Module } from '@nestjs/common';
import { PmiController } from './pmi.controller';
import { VendorService } from '../vendor/vendor.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { VendorDetails } from '../vendor/entities/vendor-details.entity';
import { VendorDocs } from '../vendor/entities/vendor-docs.entity';
import { VendorModule } from 'src/vendor/vendor.module';
import { MailModule } from 'src/common/mail/mail.module';
import { ServiceUtility } from 'src/common/utils/service-utils.common';
import { Role } from 'src/roles/entities/role.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([VendorDetails, Role, User]),
    VendorModule,
    MailModule,
  ],
  controllers: [PmiController],
  providers: [VendorService, ServiceUtility],
})
export class PmiModule {}
