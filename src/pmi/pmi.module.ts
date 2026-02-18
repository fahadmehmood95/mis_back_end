import { Module } from '@nestjs/common';
import { PmiController } from './pmi.controller';
import { VendorModule } from 'src/vendor/vendor.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [VendorModule, AuthModule],
  controllers: [PmiController],
})
export class PmiModule {}
