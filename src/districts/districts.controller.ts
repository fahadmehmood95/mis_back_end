import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { DistrictsService } from './districts.service';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { District } from './entities/district.entity';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';
import { AdminRoleGuard } from 'src/auth/guards/admin-role.guard';
import { MedicineStoreService } from 'src/medicine-store/medicine-store.service';
import { GetMedicineStoreFiltersDto } from 'src/medicine-store/dto/get-medicine-store-filters.dto';

@ApiTags('Districts')
@Controller('districts')
@UseGuards(JwtOrAuthGuard)
export class DistrictsController {
  constructor(
    private readonly districtsService: DistrictsService,
    private readonly medicineStoreService: MedicineStoreService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all districts',
    description: 'Retrieves a list of all available districts.',
    tags: ['User', 'Admin'],
  })
  @ApiResponse({
    status: 200,
    description: 'List of districts.',
    type: [District],
  })
  findAll() {
    return this.districtsService.findAll();
  }

  @Get('division/:division_id')
  @ApiOperation({
    summary: 'Get all districts associated with division ID',
    description:
      'Retrieves all districts linked to a specific division using the division ID.',
    tags: ['User', 'Admin'],
  })
  @ApiResponse({
    status: 200,
    description: 'List of districts.',
    type: [District],
  })
  findAllByDivision(@Param('division_id', ParseIntPipe) divisionId: number) {
    return this.districtsService.findAllByDivision(divisionId);
  }

  @Get(':districtId/medicine-store')
  @UseGuards(AdminRoleGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get medicine store records for a district',
    description:
      'Admin only. Returns paginated medicine store records for the given district.',
  })
  @ApiParam({ name: 'districtId', type: Number, required: true, example: 1 })
  @ApiOkResponse({ description: 'Medicine store records fetched successfully' })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - token missing or invalid',
  })
  @ApiForbiddenResponse({ description: 'Admin access only' })
  getMedicineStore(
    @Param('districtId', ParseIntPipe) districtId: number,
    @Query() filters: GetMedicineStoreFiltersDto,
  ) {
    return this.medicineStoreService.findAll(filters, districtId);
  }
}
