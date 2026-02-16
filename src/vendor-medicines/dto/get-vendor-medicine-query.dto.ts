// dto/get-vendor-medicine.query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
import { CONTRACT_YEAR_REGEX } from './update-vendor-medicines.dto';
import { PaginationDto } from 'src/common/dto/pagination-dto';

export class GetVendorMedicineQueryDto extends PaginationDto {
  @ApiPropertyOptional({
    example: 10,
    description: 'Vendor ID (same as userId / mis_user_id)',
  })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  vendorId?: number;

  @ApiPropertyOptional({ example: 12, description: 'Medicine ID' })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  medicineId?: number;

  @ApiPropertyOptional({ example: 3, description: 'Variant ID' })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  variantId?: number;

  @ApiPropertyOptional({
    example: '2025-2026',
    description: 'Contract year in YYYY-YYYY format',
  })
  @IsOptional()
  @IsString()
  @Matches(CONTRACT_YEAR_REGEX, {
    message: 'year must be in format YYYY-YYYY e.g. 2025-2026',
  })
  year?: string;
}
