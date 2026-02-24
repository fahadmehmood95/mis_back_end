import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MedicineDto {
  @ApiProperty({ example: 12 })
  id: number;

  @ApiProperty({ example: 'Paracetamol' })
  name: string;

  @ApiPropertyOptional({ example: 'Acetaminophen' })
  generic_name: string;

  @ApiPropertyOptional({ example: 'Pain reliever' })
  description: string;

  @ApiProperty({ example: 'Analgesic' })
  category: string;

  @ApiProperty({ example: false })
  contraceptive: boolean;
}

export class VariantDto {
  @ApiProperty({ example: 3 })
  id: number;

  @ApiProperty({ example: '500mg' })
  strength: string;

  @ApiProperty({ example: 'mg' })
  unit: string;
}

export class VendorMedicineResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 10 })
  userId: number;

  @ApiProperty({ example: 12 })
  medicineId: number;

  @ApiProperty({ example: 3 })
  variantId: number;

  @ApiProperty({ example: 120.5 })
  unitPrice: number;

  @ApiProperty({ example: '2025-2026' })
  contractYear: string;

  @ApiProperty({ example: '2025-07-01' })
  contractStartDate: string;

  @ApiProperty({ example: '2026-06-30' })
  contractEndDate: string;

  @ApiPropertyOptional({ type: () => MedicineDto })
  medicine: MedicineDto;

  @ApiPropertyOptional({ type: () => VariantDto })
  variant: VariantDto;
}
