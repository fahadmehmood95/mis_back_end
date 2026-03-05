import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ProcurementOrderService } from './procurement-order.service';
import { CreateProcurementOrdersDto } from './dto/procurement-order-request.dto';
import { GetProcurementOrdersFiltersDto } from './dto/get-procurement-orders-filters.dto';
import { DHORoleGuard } from 'src/auth/guards/dho-role.guard';
import { RoleName } from 'src/common/enums/enums';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';
import { DhoOrStoreKeeperRoleGuard } from 'src/auth/guards/dho-or-store-keeper-role.guard';

@ApiTags('Procurement Orders')
@UseGuards(JwtOrAuthGuard)
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - token missing or invalid',
})
@Controller('procurement-order')
export class ProcurementOrderController {
  constructor(private readonly orderService: ProcurementOrderService) {}

  @Post()
  @UseGuards(DHORoleGuard)
  @ApiOperation({
    summary: 'Create procurement orders',
    description:
      'Creates procurement orders grouped by unique userId. Each unique userId gets one order with its own order details. Validates against active vendor medicine contracts.',
  })
  @ApiBody({ type: CreateProcurementOrdersDto })
  @ApiCreatedResponse({ description: 'Orders created successfully' })
  async create(
    @Body() dto: CreateProcurementOrdersDto,
    @Request() request: Request,
  ) {
    const user = (request as any).user;
    const userId = user?.userId;
    const districtId = user?.districtId;
    return this.orderService.create(dto, userId, districtId);
  }

  @Get()
  @UseGuards(DhoOrStoreKeeperRoleGuard)
  @ApiOperation({
    summary: 'Get all procurement orders',
    description:
      'Returns paginated procurement orders. Admin sees all orders. All other roles are filtered by their district.',
  })
  @ApiForbiddenResponse({
    description: 'DHO, Store Keeper or Admin access only',
  })
  @ApiOkResponse({
    description: 'Procurement orders fetched successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        status: { type: 'number', example: 200 },
        message: {
          type: 'string',
          example: 'Procurement orders fetched successfully',
        },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        count: { type: 'number', example: 25 },
        lastPage: { type: 'number', example: 3 },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              orderNumber: { type: 'string', example: 'PO-20260219-1' },
              orderStatus: {
                type: 'string',
                enum: [
                  'Draft',
                  'Sent to Vendor',
                  'Acknowledged by Vendor',
                  'In preparation',
                  'Dispatched by Vendor',
                  'Received by DHO',
                  'GRN Generated',
                  'GRN Verified and Approved',
                ],
                example: 'Sent to Vendor',
              },
              userId: { type: 'number', example: 5 },
              districtId: { type: 'number', example: 2 },
              completionDate: {
                type: 'string',
                format: 'date',
                example: '2026-03-21',
              },
              urgency: {
                type: 'string',
                enum: ['low', 'medium', 'high'],
                example: 'medium',
              },
              createdAt: {
                type: 'string',
                format: 'date-time',
                example: '2026-02-19T10:00:00.000Z',
              },
              updatedAt: {
                type: 'string',
                format: 'date-time',
                example: '2026-02-19T10:00:00.000Z',
              },
            },
          },
        },
      },
    },
  })
  async findAll(
    @Query() filters: GetProcurementOrdersFiltersDto,
    @Req() request: Request,
  ) {
    const user = (request as any).user;
    const role = user?.role;
    const districtId =
      role === RoleName.ADMIN ? null : (user?.districtId ?? null);
    return this.orderService.findAll(filters, districtId);
  }

  @Get(':id')
  @UseGuards(DhoOrStoreKeeperRoleGuard)
  @ApiOperation({
    summary: 'Get procurement order by ID',
    description:
      'Returns a single procurement order with its details including medicine and variant info. Admin can access any order, DHO can only access their own.',
  })
  @ApiParam({ name: 'id', type: Number, required: true, example: 1 })
  @ApiForbiddenResponse({ description: 'DHO or Admin access only' })
  @ApiNotFoundResponse({ description: 'Procurement order not found' })
  @ApiOkResponse({
    description: 'Procurement order fetched successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
        orderNumber: { type: 'string', example: 'PO-20260219-1' },
        orderStatus: {
          type: 'string',
          enum: [
            'Draft',
            'Sent to Vendor',
            'Acknowledged by Vendor',
            'In preparation',
            'Dispatched by Vendor',
            'Received by DHO',
            'GRN Generated',
            'GRN Verified and Approved',
          ],
          example: 'Sent to Vendor',
        },
        userId: { type: 'number', example: 5 },
        districtId: { type: 'number', example: 2 },
        completionDate: {
          type: 'string',
          format: 'date',
          example: '2026-03-21',
        },
        urgency: {
          type: 'string',
          enum: ['low', 'medium', 'high'],
          example: 'medium',
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2026-02-19T10:00:00.000Z',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
          example: '2026-02-19T10:00:00.000Z',
        },
        details: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 10 },
              procurementOrderId: { type: 'number', example: 1 },
              medicineId: { type: 'number', example: 3 },
              medicineVariantId: { type: 'number', example: 7 },
              unitPrice: { type: 'number', example: 12.5 },
              quantity: { type: 'number', example: 100 },
              totalPrice: { type: 'number', example: 1250 },
              medicine: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 3 },
                  name: { type: 'string', example: 'Paracetamol' },
                  generic_name: { type: 'string', example: 'Acetaminophen' },
                  description: {
                    type: 'string',
                    example: 'Pain reliever and fever reducer',
                  },
                  category: { type: 'string', example: 'Analgesic' },
                  contraceptive: { type: 'boolean', example: false },
                },
              },
              variant: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 7 },
                  strength: { type: 'string', example: '500mg' },
                  unit: {
                    type: 'string',
                    enum: [
                      'Tablet',
                      'Capsule',
                      'Injection',
                      'Sachet',
                      'Syrup',
                      'Bottle',
                      'Cream',
                      'Condom',
                      'Pill',
                      'Iud',
                      'Implant',
                      'IV Infusion',
                      'Nebules',
                    ],
                    example: 'Tablet',
                  },
                },
              },
            },
          },
        },
      },
    },
  })
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @Request() request: Request,
  ) {
    const user = (request as any).user;
    const role = user?.role;
    const createdById = role === RoleName.ADMIN ? undefined : user?.userId;
    return this.orderService.findById(id, createdById);
  }

  @Patch(':id/dho/next-status')
  @UseGuards(DhoOrStoreKeeperRoleGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Advance DHO procurement order status',
    description:
      'Advances the order through the DHO status chain: "Dispatched by Vendor" → "Received by DHO" → "GRN Generated" → "GRN Verified and Approved". Returns 400 if the current status is not part of this chain.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    required: true,
    example: 1,
    description: 'Procurement order ID',
  })
  @ApiOkResponse({
    description: 'Order status successfully advanced',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
        orderNumber: { type: 'string', example: 'PO-20260219-1' },
        orderStatus: { type: 'string', example: 'Received by DHO' },
        userId: { type: 'number', example: 5 },
        districtId: { type: 'number', example: 2 },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Procurement order not found' })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - token missing or invalid',
  })
  @ApiForbiddenResponse({ description: 'DHO or Admin access only' })
  async markAsReceivedByDho(
    @Param('id', ParseIntPipe) id: number,
    @Request() request: Request,
  ) {
    const userId = (request as any).user?.userId;
    return this.orderService.updateStatusViaDho(id, userId);
  }
}
