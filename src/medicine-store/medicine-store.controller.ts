import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { MedicineStoreService } from './medicine-store.service';
import { GetMedicineStoreFiltersDto } from './dto/get-medicine-store-filters.dto';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';
import { RoleName } from 'src/common/enums/enums';
import { DhoOrStoreKeeperRoleGuard } from 'src/auth/guards/dho-or-store-keeper-role.guard';

@ApiTags('Medicine Store')
@UseGuards(JwtOrAuthGuard)
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - token missing or invalid',
})
@Controller('medicine-store')
export class MedicineStoreController {
  constructor(private readonly medicineStoreService: MedicineStoreService) {}

  @Get()
  @UseGuards(DhoOrStoreKeeperRoleGuard)
  @ApiOperation({
    summary: 'Get all medicine store records',
    description:
      'Returns paginated medicine store records with district info. Admin sees all districts; other roles are scoped to their own district.',
  })
  @ApiOkResponse({ description: 'Medicine store records fetched successfully' })
  findAll(
    @Query() filters: GetMedicineStoreFiltersDto,
    @Req() request: Request,
  ) {
    const user = (request as any).user;
    const districtId =
      user?.role === RoleName.ADMIN ? null : (user?.districtId ?? null);
    return this.medicineStoreService.findAll(filters, districtId);
  }
}
