import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum } from 'class-validator';
import { PaginationDto } from 'src/common/utils/pagination.dto';
import { OrderProcurementStatus } from 'src/common/app.constants';

export class GetVendorProcurementOrdersDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'PO-20260217' })
  @IsOptional()
  @IsString()
  orderNumber?: string;

  @ApiPropertyOptional({ enum: OrderProcurementStatus })
  @IsOptional()
  @IsEnum(OrderProcurementStatus)
  orderStatus?: OrderProcurementStatus;
}
