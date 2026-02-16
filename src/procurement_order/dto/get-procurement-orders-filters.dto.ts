import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';
import { PaginationDto } from 'src/common/utils/pagination.dto';
import { OrderProcurementStatus } from 'src/common/app.constants';

export class GetProcurementOrdersFiltersDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'PO-20260217' })
  @IsOptional()
  @IsString()
  orderNumber?: string;

  @ApiPropertyOptional({ enum: OrderProcurementStatus })
  @IsOptional()
  @IsEnum(OrderProcurementStatus)
  orderStatus?: OrderProcurementStatus;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  @IsInt()
  userId?: number;
}
