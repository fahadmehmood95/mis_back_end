import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { ProcurementOrderService } from './procurement-order.service';
import { CreateProcurementOrdersDto } from './dto/procurement-order-request.dto';
import { JwtDHOAuthGuard } from 'src/auth/guards/jwt-dho-auth.guard';

@ApiTags('Procurement Orders')
@Controller('procurement-order')
export class ProcurementOrderController {
  constructor(private readonly orderService: ProcurementOrderService) {}

  @Post()
  //  @UseGuards(JwtDHOAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: CreateProcurementOrdersDto })
  async create(
    @Body() dto: CreateProcurementOrdersDto,
    @Request() request: Request,
  ) {
    const userId = ((request as any).user as any)?.sub;
    return this.orderService.create(dto, userId);
  }
}
