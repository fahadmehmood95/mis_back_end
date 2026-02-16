// vendor-medicine.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { VendorMedicineService } from './vendor-medicine.service';
import { GetMedicineVariantsQueryDto } from './dto/get-medicine-variant.dto';
import { GetVendorMedicineQueryDto } from './dto/get-vendor-medicine-query.dto';
import { MedicineVariantWithMedicineDto } from './dto/medicine-variant-response.dto';
import { VendorMedicineResponseDto } from './dto/vendor-medicine-response.dto';

@ApiTags('Vendor Medicines')
@ApiBearerAuth()
@Controller('vendor-medicines')
export class VendorMedicineController {
  constructor(private readonly vendorMedicineService: VendorMedicineService) {}

  @Get('medicine/variants')
  @ApiOperation({
    summary: 'Get medicine variants by medicineId OR medicineName',
  })
  @ApiOkResponse({
    type: MedicineVariantWithMedicineDto,
    isArray: true,
  })
  async getMedicineVariants(@Query() q: GetMedicineVariantsQueryDto) {
    const medicineId = q.medicineId ? Number(q.medicineId) : undefined;
    return this.vendorMedicineService.getMedicineVariants({
      medicineId,
      medicineName: q.medicineName,
    });
  }

  @Get()
  @ApiOperation({
    summary:
      'Fetch vendor medicine rates with filters (vendorId=userId, medicineId, variantId, year)',
  })
  @ApiOkResponse({
    type: VendorMedicineResponseDto,
    isArray: true,
  })
  async getVendorMedicines(@Query() query: GetVendorMedicineQueryDto) {
    return this.vendorMedicineService.getVendorMedicines(query);
  }
}
