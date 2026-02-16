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
    schema: {
      example: [{ variantId: 1, medicineId: 12, name: '500 mg' }],
    },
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
    schema: {
      example: [
        {
          id: 1,
          userId: 10,
          medicineId: 12,
          variantId: 3,
          unitPrice: 120.5,
          contractYear: '2025-2026',
          contractStartDate: '2025-07-01',
          contractEndDate: '2026-06-30',
        },
      ],
    },
  })
  async getVendorMedicines(@Query() query: GetVendorMedicineQueryDto) {
    return this.vendorMedicineService.getVendorMedicines(query);
  }
}
