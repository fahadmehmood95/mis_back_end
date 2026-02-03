import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { MedicineService } from './medicine.service';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';
import { GetMedicinesFiltersDto } from './dto/get-medicines-filters.dto';
import { GetMedicinesResponseDto } from './dto/medicine-response.dto';

@Controller('medicine')
export class MedicineController {
  constructor(private readonly medicineService: MedicineService) {}

  @Get()
  @UseGuards(JwtOrAuthGuard)
  @ApiOperation({
    summary: 'Retrieve a paginated list of medicines',
    description: 'Returns a list of medicines filtered by optional parameters.',
  })
  @ApiResponse({
    status: 200,
    description: 'Medicines fetched successfully',
    type: GetMedicinesResponseDto,
  })
  getMedicines(@Query() filters: GetMedicinesFiltersDto) {
    return this.medicineService.getMedicines(filters);
  }
}
