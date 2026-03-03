import {
  Controller,
  Body,
  UseInterceptors,
  BadRequestException,
  UseGuards,
  Get,
  Query,
  Put,
  Param,
  Delete,
  ParseIntPipe,
  Req,
  Patch,
  Post,
  UploadedFiles,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Response } from 'express';
import { Res } from '@nestjs/common';

import { VendorService } from './vendor.service';
import { GetVendorsFiltersDto } from './dto/get-vendors-filters.dto';
import { PmiRoleGuard } from 'src/auth/guards/pmi-role.guard';
import { VendorRoleGuard } from 'src/auth/guards/vendor-role.guard';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { VendorDocInterceptor } from 'src/common/uploads/file-interceptors';
import { ReplaceVendorMedicinesDto } from 'src/vendor-medicines/dto/create-vendor-medicines.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { VendorDocs } from './entities/vendor-docs.entity';
import { Repository } from 'typeorm';
import { VendorListResponseDto } from './dto/vendor.responses.dto';
import { UpdateVendorResponseDto } from './dto/update-vendor-response.dto';
import { GetVendorByIdResponseDto } from './dto/get-vendor-by-id-response.dto';
import { GetVendorMedicinesQueryDto } from './dto/get-vendor-medicine.dto';
import { VendorMedicinePaginatedResponseDto } from './dto/paginated-response.dto';
import { GetVendorProcurementOrdersDto } from './dto/get-vendor-procurement-orders.dto';
import { ProcurementOrderService } from 'src/procurement_order/procurement-order.service';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';
import { PmiOrVendorRoleGuard } from 'src/auth/guards/pmi-or-vendor-role.guard';
import { RoleName } from 'src/common/enums/enums';

@ApiTags('Vendor')
@UseGuards(JwtOrAuthGuard)
@Controller('vendor')
export class VendorController {
  constructor(
    private readonly vendorService: VendorService,
    private readonly procurementOrderService: ProcurementOrderService,

    @InjectRepository(VendorDocs)
    private readonly vendorDocsRepo: Repository<VendorDocs>,
  ) {}

  @Get('/procurement-orders')
  @UseGuards(VendorRoleGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get procurement orders for the logged-in vendor' })
  @ApiOkResponse({
    description: 'Procurement orders fetched successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        status: { type: 'number', example: 200 },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              userId: { type: 'number', example: 5 },
              orderStatus: { type: 'string', example: 'Sent to Vendor' },
              orderNumber: { type: 'string', example: 'PO-20260217-1' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'number' },
                    medicineId: { type: 'number' },
                    medicineVariantId: { type: 'number' },
                    unitPrice: { type: 'number' },
                    quantity: { type: 'number' },
                    totalPrice: { type: 'number' },
                  },
                },
              },
            },
          },
        },
        message: { type: 'string' },
        page: { type: 'number' },
        limit: { type: 'number' },
        count: { type: 'number' },
        lastPage: { type: 'number' },
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Vendor or Admin access only' })
  async getVendorProcurementOrders(
    @Req() request: Request,
    @Query() filters: GetVendorProcurementOrdersDto,
  ) {
    const userId = ((request as any).user as any)?.userId;
    return this.procurementOrderService.getUserProcurementOrders(
      userId,
      filters,
    );
  }

  @Patch('/:vendorId/procurement-order/:orderId/next-status')
  @UseGuards(VendorRoleGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Advance procurement order to next status',
    description:
      'Vendor can move order status from "Sent to Vendor" through "Dispatched by Vendor". Throws conflict if order is beyond vendor-managed statuses.',
  })
  @ApiParam({ name: 'vendorId', type: Number, required: true, example: 1 })
  @ApiParam({ name: 'orderId', type: Number, required: true, example: 1 })
  @ApiOkResponse({ description: 'Order status advanced successfully' })
  @ApiNotFoundResponse({
    description: 'Procurement order not found for this vendor',
  })
  @ApiConflictResponse({
    description: 'Order cannot be moved to the next status from vendor side',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Vendor or Admin access only' })
  async advanceOrderStatus(
    @Req() request: Request,
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    const vendorUserId = ((request as any).user as any)?.userId;
    return this.procurementOrderService.advanceVendorOrderStatus(
      orderId,
      vendorUserId,
    );
  }

  @Get('/')
  @ApiBearerAuth()
  @ApiOkResponse({ type: VendorListResponseDto })
  async getVendorsWithFilters(@Query() filters: GetVendorsFiltersDto) {
    return this.vendorService.getVendorsWithFilters(filters);
  }

  @Put('/:vendorId')
  @UseGuards(PmiRoleGuard)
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
  @UseGuards(PmiRoleGuard)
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

  @Get('/vendor-medicine')
  @UseGuards(PmiOrVendorRoleGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get vendor medicines',
    description:
      'Returns paginated vendor medicine contracts. Optionally filter by vendorId.',
  })
  @ApiOkResponse({ type: VendorMedicinePaginatedResponseDto })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - token missing or invalid',
  })
  @ApiForbiddenResponse({ description: 'PMI or Admin access only' })
  async getVendorMedicines(
    @Query() query: GetVendorMedicinesQueryDto,
    @Req() request: Request,
  ) {
    const user = (request as any).user;
    if (user?.role === RoleName.VENDOR) {
      query.vendorId = user.userId;
    }
    return this.vendorService.getVendorMedicines(query);
  }

  @Get('/:vendorId')
  @UseGuards(PmiRoleGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ type: GetVendorByIdResponseDto })
  @ApiParam({ name: 'vendorId', type: Number, required: true, example: 1 })
  async getVendorById(
    @Param('vendorId', ParseIntPipe) vendorId: number,
  ): Promise<GetVendorByIdResponseDto> {
    return this.vendorService.getVendorById(vendorId);
  }

  @Put('/:vendorId/vendor-medicine')
  @UseGuards(PmiRoleGuard)
  @ApiBearerAuth()
  async replaceAll(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Body() dto: ReplaceVendorMedicinesDto,
  ) {
    return this.vendorService.replaceAllForYear(vendorId, dto);
  }

  @Post('/:vendorId/vendor-medicine')
  @UseGuards(PmiRoleGuard)
  @ApiBearerAuth()
  async createBulk(
    @Param('vendorId', ParseIntPipe) vendorId: number,
    @Body() dto: ReplaceVendorMedicinesDto,
  ) {
    return this.vendorService.createForYear(vendorId, dto);
  }

  @Delete('/:vendorId/vendor-medicine')
  @UseGuards(PmiRoleGuard)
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
  @UseGuards(PmiRoleGuard)
  async downloadVendorDoc(
    @Param('vendorId') vendorId: number,
    @Param('docId') docId: number,
    @Res() res: Response,
  ) {
    const doc = await this.vendorDocsRepo.findOne({
      where: { id: docId, userId: vendorId },
    });
    if (!doc) throw new NotFoundException('Document not found');

    return res.sendFile(doc.documentPath, {
      root: process.cwd(),
    });
  }
}
