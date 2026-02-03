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

@ApiTags('Vendor')
@Controller('vendor')
export class VendorController {
  constructor(private readonly vendorService: VendorService) {}

  @Get('/')
  @UseGuards()
  @ApiBearerAuth()
  async getVendorsWithFilters(@Query() filters: GetVendorsFiltersDto) {
    return this.vendorService.getVendorsWithFilters(filters);
  }
}
