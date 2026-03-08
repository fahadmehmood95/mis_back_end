import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FacilityOrder } from './entities/facility-order.entity';
import { FacilityOrderDetails } from './entities/facility-order-details.entity';
import { FacilityOrderController } from './facility-orders.controller';
import { FacilityOrderService } from './facility-order.service';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';
import { Facility } from 'src/facilities/entities/facility.entity';
import { User } from 'src/users/entities/user.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FacilityOrder,
      FacilityOrderDetails,
      Medicine,
      MedicineVariant,
      Facility,
      User,
    ]),
    AuthModule,
  ],
  controllers: [FacilityOrderController],
  providers: [FacilityOrderService],
})
export class FacilityOrdersModule {}
