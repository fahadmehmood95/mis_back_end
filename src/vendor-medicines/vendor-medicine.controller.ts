// vendor-medicine.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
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
import { VendorsByMedicineVariantResponseDto } from './dto/get-vendor-medicine-variant-response.dto';
import { GetVendorsByMedicineVariantQueryDto } from './dto/get-vendor-medicine-variant.dto';
import { GetVendorContractsQueryDto } from './dto/get-vendor-contracts-query.dto';
import { JwtUserAuthGuard } from 'src/auth/jwt-user-auth.guard';
import { DhoOrPmiRoleGuard } from 'src/auth/guards/dho-or-pmi-role.guard';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';

@ApiTags('Vendor Medicines')
@ApiBearerAuth()
@UseGuards(JwtOrAuthGuard)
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

  @Get('contracts')
  @UseGuards(DhoOrPmiRoleGuard)
  @ApiOperation({
    summary: 'Get all vendor contracts grouped by vendor and contract year',
  })
  async getContracts(@Query() q: GetVendorContractsQueryDto) {
    return this.vendorMedicineService.getContracts({
      contractYear: q.contractYear,
      firstName: q.firstName,
      lastName: q.lastName,
      companyName: q.companyName,
      email: q.email,
      page: q.page,
      limit: q.limit,
    });
  }

  @Get('vendors')
  @UseGuards(DhoOrPmiRoleGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Get vendors that have a medicine+variant rate for the current contract year',
  })
  @ApiOkResponse({ type: VendorsByMedicineVariantResponseDto })
  async getVendorsByMedicineVariant(
    @Query() q: GetVendorsByMedicineVariantQueryDto,
  ) {
    return this.vendorMedicineService.getVendorsByMedicineVariant({
      medicineId: q.medicineId,
      variantId: q.variantId,
      page: q.page,
      limit: q.limit,
    });
  }

  @Get()
  @UseGuards(DhoOrPmiRoleGuard)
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
