import { Module } from '@nestjs/common';
import { VendorMedicineController } from './vendor-medicine.controller';
import { VendorMedicineService } from './vendor-medicine.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorMedicine } from './entities/vendor-medicines.entity';

@Module({
  imports: [TypeOrmModule.forFeature([VendorMedicine])],
  controllers: [VendorMedicineController],
  providers: [VendorMedicineService],
  exports: [VendorMedicineService],
})
export class VendorMedicineModule {}
