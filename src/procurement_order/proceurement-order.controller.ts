import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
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
    const userId = ((request as any).user as any)?.userId;
    return this.orderService.create(dto, userId);
  }

  @Get()
  @UseGuards(DHORoleGuard)
  @ApiOperation({
    summary: 'Get all procurement orders',
    description:
      'Returns paginated procurement orders. Admin sees all orders, DHO sees only their own orders.',
  })
  @ApiOkResponse({ description: 'Procurement orders fetched successfully' })
  async findAll(
    @Query() filters: GetProcurementOrdersFiltersDto,
    @Req() request: Request,
  ) {
    const user = (request as any).user;
    const role = user?.role;
    const createdById = role === RoleName.ADMIN ? undefined : user?.userId;
    return this.orderService.findAll(filters, createdById);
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
}
