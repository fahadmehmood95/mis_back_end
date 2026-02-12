import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { PaginationDto } from 'src/common/utils/pagination.dto';

export class GetVendorMedicinesQueryDto extends PaginationDto {
  @ApiPropertyOptional({ type: Number, example: 12 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  vendorId?: number;
}
