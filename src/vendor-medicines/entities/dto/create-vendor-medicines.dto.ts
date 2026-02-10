import { Type } from 'class-transformer';
import {
  IsArray,
  ValidateNested,
  IsInt,
  Min,
  IsNumber,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const CONTRACT_YEAR_REGEX = /^\d{4}-\d{4}$/;

export class VendorMedicineUpsertItemDto {
  @ApiProperty({
    example: 101,
    description: 'Medicine ID',
  })
  @IsInt()
  @Min(1)
  medicineId: number;

  @ApiProperty({
    example: 5,
    description: 'Medicine variant ID',
  })
  @IsInt()
  @Min(1)
  variantId: number;

  @ApiProperty({
    example: 249.5,
    description: 'Unit price for this medicine variant',
  })
  @IsNumber()
  @Min(0)
  unitPrice: number;
}

export class ReplaceVendorMedicinesDto {
  @ApiProperty({
    example: '2025-2026',
    description: 'Fiscal contract year (YYYY-YYYY)',
  })
  @Matches(CONTRACT_YEAR_REGEX)
  contractYear: string;

  @ApiProperty({
    type: [VendorMedicineUpsertItemDto],
    example: [
      {
        medicineId: 101,
        variantId: 5,
        unitPrice: 249.5,
      },
      {
        medicineId: 101,
        variantId: 6,
        unitPrice: 310,
      },
      {
        medicineId: 205,
        variantId: 2,
        unitPrice: 99.99,
      },
    ],
    description: 'List of medicines and variants with pricing',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VendorMedicineUpsertItemDto)
  items: VendorMedicineUpsertItemDto[];
}
