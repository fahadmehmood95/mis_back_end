import { Module } from '@nestjs/common';
import { DistrictsService } from './districts.service';
import { DistrictsController } from './districts.controller';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { District } from './entities/district.entity';
import { User } from 'src/users/entities/user.entity';
import { MedicineStoreModule } from 'src/medicine-store/medicine-store.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, District]),
    AuthModule,
    MedicineStoreModule,
  ],
  controllers: [DistrictsController],
  providers: [DistrictsService],
})
export class DistrictsModule {}
