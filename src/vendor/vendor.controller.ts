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
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';

import { VendorService } from './vendor.service';
import { GetVendorsFiltersDto } from './dto/get-vendors-filters.dto';
import { JwtPmiAuthGuard } from 'src/auth/guards/jwt-pmi-auth.guard';
import { JwtPmiOrAdminAuthGuard } from 'src/auth/guards/jwt-pmi-or-admin.guard';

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
}
