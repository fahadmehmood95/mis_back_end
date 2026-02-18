import {
  Controller,
  Get,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { DistrictsService } from './districts.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { District } from './entities/district.entity';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';

@ApiTags('Districts')
@Controller('districts')
@UseGuards(JwtOrAuthGuard)
export class DistrictsController {
  constructor(private readonly districtsService: DistrictsService) {}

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
}
