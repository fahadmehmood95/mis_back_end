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
  UploadedFiles,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { Res } from '@nestjs/common';

import { VendorService } from './vendor.service';
import { GetVendorsFiltersDto } from './dto/get-vendors-filters.dto';
import { JwtPmiAuthGuard } from 'src/auth/guards/jwt-pmi-auth.guard';
import { JwtPmiOrAdminAuthGuard } from 'src/auth/guards/jwt-pmi-or-admin.guard';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { VendorDocInterceptor } from 'src/common/uploads/file-interceptors';
import { MisVendor } from './entities/vendor.entity';
import { ReplaceVendorMedicinesDto } from 'src/vendor-medicines/entities/dto/create-vendor-medicines.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { MisVendorDocs } from './entities/vendorDocs.entity';
import { Repository } from 'typeorm';
import { VendorListResponseDto } from './dto/vendor.responses.dto';
import { UpdateVendorResponseDto } from './dto/update-vendor-response.dto';
import { GetVendorByIdResponseDto } from './dto/get-vendor-by-id-response.dto';
import { GetVendorMedicinesQueryDto } from './dto/get-vendor-medicine.dto';
import { VendorMedicinePaginatedResponseDto } from './dto/paginated-response.dto';

@ApiTags('Vendor')
@Controller('vendor')
export class VendorController {
  constructor(
    private readonly vendorService: VendorService,

    @InjectRepository(MisVendorDocs)
    private readonly vendorDocsRepo: Repository<MisVendorDocs>,
  ) {}

  @Get('/')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ type: VendorListResponseDto })
  async getVendorsWithFilters(@Query() filters: GetVendorsFiltersDto) {
    return this.vendorService.getVendorsWithFilters(filters);
  }

  @Put('/:vendorId')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'vendorId', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        documents: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description:
            'Vendor registration documents (PDF, JPG, PNG, DOC, DOCX)',
        },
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
  @ApiOkResponse({ type: UpdateVendorResponseDto })
  async updateVendor(
    @Param('vendorId') vendorId: number,
    @Body() dto: UpdateVendorDto,
    @UploadedFiles() documents?: Express.Multer.File[],
  ) {
    return this.vendorService.updateVendor(vendorId, dto, documents);
  }

  @Delete('/:vendorId/docs')
  @UseGuards(JwtPmiOrAdminAuthGuard)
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

  @Get('/get/vendor-medicine')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  async getVendorMedicines(@Query() query: GetVendorMedicinesQueryDto) {
    return this.vendorService.getVendorMedicines(query);
  }

  @Get('/:vendorId')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ type: GetVendorByIdResponseDto })
  @ApiParam({ name: 'vendorId', type: Number, required: true, example: 1 })
  async getVendorById(
    @Param('vendorId', ParseIntPipe) vendorId: number,
  ): Promise<GetVendorByIdResponseDto> {
    return this.vendorService.getVendorById(vendorId);
  }

  @Put('/:vendorId/vendor-medicine')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  async replaceAll(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Body() dto: ReplaceVendorMedicinesDto,
  ) {
    return this.vendorService.replaceAllForYear(vendorId, dto);
  }

  @Post('/:vendorId/vendor-medicine')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  async createBulk(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Body() dto: ReplaceVendorMedicinesDto,
  ) {
    return this.vendorService.createForYear(vendorId, dto);
  }

  @Delete('/:vendorId/vendor-medicine')
  @UseGuards(JwtPmiOrAdminAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({
    description: 'Vendor medicines deleted for the given contract year',
    schema: {
      type: 'object',
      properties: {
        deleted: {
          type: 'boolean',
          example: true,
        },
        count: {
          type: 'number',
          example: 7,
        },
      },
    },
  })
  @ApiQuery({ name: 'contractYear', required: true, example: '2025-2026' })
  async deleteBulk(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Query('contractYear') contractYear: string,
  ) {
    return this.vendorService.deleteForYear(vendorId, contractYear);
  }

  @Get('/:vendorId/docs/:docId')
  @UseGuards(JwtPmiAuthGuard)
  async downloadVendorDoc(
    @Param('vendorId') vendorId: number,
    @Param('docId') docId: number,
    @Res() res: Response,
  ) {
    const doc = await this.vendorDocsRepo.findOne({
      where: { id: docId, misVendorId: vendorId },
    });
    if (!doc) throw new NotFoundException('Document not found');

    return res.sendFile(doc.documentPath, {
      root: process.cwd(),
    });
  }
}
