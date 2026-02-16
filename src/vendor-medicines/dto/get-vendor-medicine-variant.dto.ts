import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { PaginationDto } from 'src/common/utils/pagination.dto';

export class GetVendorsByMedicineVariantQueryDto extends PaginationDto {
  @ApiProperty({ example: 12 })
  @Type(() => Number)
  @IsInt()
  medicineId: number;

  @ApiProperty({ example: 3 })
  @Type(() => Number)
  @IsInt()
  variantId: number;
}
