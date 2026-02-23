import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicineStore } from './entities/medicine-store.entity';
import { MedicineStoreService } from './medicine-store.service';
import { MedicineStoreController } from './medicine-store.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([MedicineStore]), AuthModule],
  controllers: [MedicineStoreController],
  providers: [MedicineStoreService],
  exports: [MedicineStoreService],
})
export class MedicineStoreModule {}
