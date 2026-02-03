import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { MedicineService } from './medicine.service';
import { JwtUserAuthGuard } from 'src/auth/jwt-user-auth.guard';
import { ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { MedicineCategories } from 'src/common/enums/enums';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';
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
  @ApiQuery({
    name: 'name',
    required: false,
    type: String,
    description: 'Filter medicines by name (partial match)',
  })
  @ApiQuery({
    name: 'category',
    required: false,
    enum: MedicineCategories,
    description: 'Filter medicines by medicine category',
  })
  @ApiQuery({
    name: 'except_category',
    required: false,
    enum: MedicineCategories,
    description: 'Do not Filter medicines by medicine category',
  })
  @ApiQuery({
    name: 'contraceptive',
    required: false,
    type: Boolean,
    description: 'Filter medicines by contraceptive status',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number for pagination (defaults to 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (defaults to 100)',
  })
  @ApiResponse({
    status: 200,
    description: 'Medicines fetched successfully',
    type: GetMedicinesResponseDto,
  })
  getMedicines(
    @Query('name') name?: string,
    @Query('category') category?: MedicineCategories,
    @Query('except_category') except_category?: MedicineCategories,
    @Query('contraceptive') contraceptive?: boolean,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 100,
  ): Promise<GetMedicinesResponseDto> {
    return this.medicineService.getMedicines({
      name,
      category,
      except_category,
      contraceptive,
      page,
      limit,
    });
  }
}
