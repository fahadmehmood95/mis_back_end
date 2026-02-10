import {
  Controller,
  Body,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
  Get,
  Query,
  Put,
  Param,
  Delete,
  ParseIntPipe,
  Req,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { VendorService } from './vendor.service';
import { GetVendorsFiltersDto } from './dto/get-vendors-filters.dto';
import { JwtPmiAuthGuard } from 'src/auth/guards/jwt-pmi-auth.guard';
import { JwtPmiOrAdminAuthGuard } from 'src/auth/guards/jwt-pmi-or-admin.guard';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { VendorDocInterceptor } from 'src/common/uploads/file-interceptors';
import { MisVendor } from './entities/vendor.entity';
import { ReplaceVendorMedicinesDto } from 'src/vendor-medicines/entities/dto/create-vendor-medicines.dto';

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

  @Put('/:vendorId')
  @UseGuards(JwtPmiAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'vendorId', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        document: { type: 'string', format: 'binary' },
        cnic: { type: 'string' },
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        companyName: { type: 'string' },
        licenseRegistrationNo: { type: 'string' },
        taxNtnNo: { type: 'string' },
        phoneNumber: { type: 'string' },
        email: { type: 'string' },
        address: { type: 'string' },
        bankAccountDetails: { type: 'string' },
      },
      required: [
        'cnic',
        'firstName',
        'lastName',
        'companyName',
        'licenseRegistrationNo',
        'taxNtnNo',
        'phoneNumber',
        'email',
        'address',
        'bankAccountDetails',
      ],
    },
  })
  @UseInterceptors(VendorDocInterceptor())
  async updateVendor(
    @Param('vendorId') vendorId: number,
    @Body() dto: UpdateVendorDto,
    @UploadedFile() document?: Express.Multer.File,
  ) {
    return this.vendorService.updateVendor(vendorId, dto, document);
  }

  @Delete('/:vendorId/docs')
  @UseGuards(JwtPmiAuthGuard)
  @ApiBearerAuth()
  @ApiParam({ name: 'vendorId', type: Number })
  @ApiQuery({
    name: 'docId',
    required: false,
    type: Number,
    description:
      'If provided, deletes only that doc. If omitted, deletes ALL docs for the vendor.',
  })
  async deleteVendorDocs(
    @Param('vendorId') vendorId: string,
    @Query('docId') docId?: string,
  ) {
    const vid = Number(vendorId);
    if (Number.isNaN(vid))
      throw new BadRequestException('vendorId must be a number');

    const parsedDocId = docId !== undefined ? Number(docId) : undefined;
    if (docId !== undefined && Number.isNaN(parsedDocId)) {
      throw new BadRequestException('docId must be a number');
    }

    return this.vendorService.deleteVendorDocs(vid, parsedDocId);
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

  @Put('/:vendorId/vendor_medicine')
  @UseGuards(JwtPmiAuthGuard)
  @ApiBearerAuth()
  async replaceAll(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Body() dto: ReplaceVendorMedicinesDto,
  ) {
    return this.vendorService.replaceAllForYear(vendorId, dto);
  }

  @Post('/:vendorId/vendor_medicine')
  @UseGuards(JwtPmiAuthGuard)
  @ApiBearerAuth()
  async createBulk(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Body() dto: ReplaceVendorMedicinesDto,
  ) {
    return this.vendorService.createForYear(vendorId, dto);
  }

  @Delete('/:vendorId/vendor_medicine')
  @UseGuards(JwtPmiAuthGuard)
  @ApiBearerAuth()
  @ApiQuery({ name: 'contractYear', required: true, example: '2025-2026' })
  async deleteBulk(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Query('contractYear') contractYear: string,
  ) {
    return this.vendorService.deleteForYear(vendorId, contractYear);
  }
}
