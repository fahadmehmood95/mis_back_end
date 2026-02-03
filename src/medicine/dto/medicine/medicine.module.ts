import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { MedicineController } from './medicine.controller';
import { MedicineService } from './medicine.service';
import { Medicine } from './entities/medicine.entity';
import { AuthModule } from 'src/auth/auth.module';
import { ServiceUtility } from 'src/common/utils/service-utils.common';
import { MedicineVariant } from './entities/medicine-variant.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Medicine, MedicineVariant]),
    AuthModule,
  ],
  controllers: [MedicineController],
  providers: [MedicineService, ServiceUtility],
})
export class MedicineModule {}
