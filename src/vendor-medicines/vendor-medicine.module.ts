import { Module } from '@nestjs/common';
import { VendorMedicineController } from './vendor-medicine.controller';
import { VendorMedicineService } from './vendor-medicine.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorMedicine } from './entities/vendor-medicines.entity';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';
import { VendorDetails } from 'src/vendor/entities/vendor-details.entity';
import { AuthModule } from 'src/auth/auth.module';
import { User } from 'src/users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      VendorMedicine,
      Medicine,
      MedicineVariant,
      VendorDetails,
      User,
    ]),
    AuthModule,
  ],
  controllers: [VendorMedicineController],
  providers: [VendorMedicineService],
  exports: [VendorMedicineService],
})
export class VendorMedicineModule {}
