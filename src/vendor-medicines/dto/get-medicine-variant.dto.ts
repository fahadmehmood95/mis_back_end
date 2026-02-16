import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class GetMedicineVariantsQueryDto {
  @ApiPropertyOptional({
    example: 12,
    description: 'Medicine ID',
  })
  @IsOptional()
  @Transform(({ value }) => (value ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  medicineId?: number;

  @ApiPropertyOptional({
    example: 'Panadol',
    description: 'Medicine name (partial or full)',
  })
  @IsOptional()
  @IsString()
  medicineName?: string;
}
