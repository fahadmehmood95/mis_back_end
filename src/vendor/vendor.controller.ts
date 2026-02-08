import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
  Get,
  Query,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiParam, ApiTags } from '@nestjs/swagger';

import { VendorService } from './vendor.service';
import { GetVendorsFiltersDto } from './dto/get-vendors-filters.dto';
import { JwtPmiAuthGuard } from 'src/auth/guards/jwt-pmi-auth.guard';
import { JwtPmiOrAdminAuthGuard } from 'src/auth/guards/jwt-pmi-or-admin.guard';
import { User } from 'src/users/entities/user.entity';
import { MisVendor } from './entities/vendor.entity';

@ApiTags('Vendor')
@Controller('vendor')
export class VendorController {
  constructor(private readonly vendorService: VendorService) {}

  @Get('/')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  async getVendorsWithFilters(@Query() filters: GetVendorsFiltersDto) {
    return this.vendorService.getVendorsWithFilters(filters);
  }

  @Get('/:vendorId')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  @ApiParam({ name: 'vendorId', type: Number, required: true, example: 1 })
  async getVendorById(
    @Param('vendorId', ParseIntPipe) vendorId: number,
  ): Promise<MisVendor> {
    return this.vendorService.getVendorById(vendorId);
  }
}
