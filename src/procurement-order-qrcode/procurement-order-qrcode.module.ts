import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcurementOrderQrCodeController } from './procurement-order-qrcode.controller';
import { ProcurementOrderQrCodeService } from './procurement-order-qrcode.service';

import { ProcurementOrder } from 'src/procurement_order/entities/procurement-order.entity';
import { ProcurementOrderDetails } from 'src/procurement_order/entities/procurement-order-details.entity';
import { AuthModule } from 'src/auth/auth.module';
import { ProcurementOrderQrCodeScan } from './entities/procurement-order-qrcode.entity';
import { User } from 'src/users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProcurementOrderQrCodeScan,
      ProcurementOrder,
      ProcurementOrderDetails,
      User,
    ]),
    AuthModule,
  ],
  controllers: [ProcurementOrderQrCodeController],
  providers: [ProcurementOrderQrCodeService],
})
export class ProcurementOrderQrCodeModule {}
