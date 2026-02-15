import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MedicineUnit } from 'src/common/enums/enums';

export class MedicineDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Paracetamol' })
  name: string;

  @ApiPropertyOptional({ example: 'Acetaminophen' })
  generic_name: string;

  @ApiPropertyOptional({ example: 'Pain reliever and fever reducer' })
  description: string;

  @ApiProperty({ example: 'Tablet' })
  category: string;

  @ApiProperty({ example: false })
  contraceptive: boolean;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  created_at: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updated_at: Date;
}

export class VariantDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: '500' })
  strength: string;

  @ApiProperty({ enum: MedicineUnit, example: MedicineUnit.TABLET })
  unit: MedicineUnit;
}

export class MedicineResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Paracetamol' })
  name: string;

  @ApiPropertyOptional({ example: 'Acetaminophen' })
  generic_name: string;

  @ApiPropertyOptional({ example: 'Pain reliever and fever reducer' })
  description: string;

  @ApiProperty({ example: 'Analgesic' })
  category: string;

  @ApiProperty({ example: false })
  contraceptive: boolean;

  @ApiProperty({ type: [VariantDto] })
  variants: VariantDto[];
}

export class GetMedicinesResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Medicines fetched successfully' })
  message: string;

  @ApiProperty({ type: [MedicineResponseDto] })
  data: MedicineResponseDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 100 })
  count: number;

  @ApiProperty({ example: 10 })
  lastPage: number;
}
