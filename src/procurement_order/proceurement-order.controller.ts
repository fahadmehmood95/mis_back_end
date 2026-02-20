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
  ApiConflictResponse,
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
    const districtId = user?.districtId ?? null;
    return this.orderService.create(dto, userId, districtId);
  }

  @Get()
  @UseGuards(DhoOrStoreKeeperRoleGuard)
  @ApiOperation({
    summary: 'Get all procurement orders',
    description:
      'Returns paginated procurement orders. Admin sees all orders. All other roles are filtered by their district.',
  })
  @ApiOkResponse({ description: 'Procurement orders fetched successfully' })
  async findAll(
    @Query() filters: GetProcurementOrdersFiltersDto,
    @Req() request: Request,
  ) {
    const user = (request as any).user;
    const role = user?.role;
    const districtId =
      role === RoleName.ADMIN ? null : (user?.districtId ?? null);
    return this.orderService.findAll(filters, role, districtId);
  }

  @Get(':id')
  @UseGuards(DHORoleGuard)
  @ApiOperation({
    summary: 'Get procurement order by ID',
    description:
      'Returns a single procurement order with its details including medicine and variant info. Admin can access any order, DHO can only access their own.',
  })
  @ApiParam({ name: 'id', type: Number, required: true, example: 1 })
  @ApiOkResponse({ description: 'Procurement order fetched successfully' })
  @ApiNotFoundResponse({ description: 'Procurement order not found' })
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
  @UseGuards(DHORoleGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Mark procurement order as received by DHO',
    description:
      'Advances the order status to "Received by DHO". The order must currently be in "Dispatched by Vendor" status, otherwise a conflict error is returned showing the current status.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    required: true,
    example: 1,
    description: 'Procurement order ID',
  })
  @ApiOkResponse({
    description: 'Order status successfully updated to "Received by DHO"',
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
  @ApiConflictResponse({
    description:
      'Order is not in "Dispatched by Vendor" status. Current status is shown in the error message.',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - token missing or invalid',
  })
  @ApiForbiddenResponse({ description: 'DHO or Admin access only' })
  async markAsReceivedByDho(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.markAsReceivedByDho(id);
  }
}
