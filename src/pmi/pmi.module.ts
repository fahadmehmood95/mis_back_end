import { Module } from '@nestjs/common';
import { PmiController } from './pmi.controller';
import { VendorModule } from 'src/vendor/vendor.module';

@Module({
  imports: [VendorModule],
  controllers: [PmiController],
})
export class PmiModule {}
