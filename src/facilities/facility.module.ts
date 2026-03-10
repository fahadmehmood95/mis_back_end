import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Facility } from './entities/facility.entity';
import { User } from 'src/users/entities/user.entity';
import { FacilityService } from './facility.service';
import { FacilityController } from './facility.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Facility, User]), AuthModule],
  controllers: [FacilityController],
  providers: [FacilityService],
})
export class FacilityModule {}
