import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { PaginationDto } from 'src/common/utils/pagination.dto';
import { ContractYearEnum } from 'src/common/enums/enums';

export class GetVendorMedicinesQueryDto extends PaginationDto {
  @ApiPropertyOptional({ type: Number, example: 12 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  vendorId?: number;

  @ApiPropertyOptional({
    enum: ContractYearEnum,
    example: ContractYearEnum.FY_2025_2026,
  })
  @IsOptional()
  @IsEnum(ContractYearEnum)
  contractYear?: ContractYearEnum;
}
