import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcurementOrder } from './entities/procurement-order.entity';
import { ProcurementOrderDetails } from './entities/procurement-order-details.entity';
import { VendorMedicine } from 'src/vendor-medicines/entities/vendor-medicines.entity';
import { MedicineStore } from 'src/medicine-store/entities/medicine-store.entity';
import { ProcurementOrderQrCodeScan } from 'src/procurement-order-qrcode/entities/procurement-order-qrcode.entity';
import { ProcurementOrderService } from './procurement-order.service';
import { ProcurementOrderController } from './proceurement-order.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProcurementOrder,
      ProcurementOrderDetails,
      VendorMedicine,
      MedicineStore,
      ProcurementOrderQrCodeScan,
    ]),
    AuthModule,
  ],
  controllers: [ProcurementOrderController],
  providers: [ProcurementOrderService],
  exports: [ProcurementOrderService],
})
export class ProcurementOrderModule {}
