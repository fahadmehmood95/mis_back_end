import { ApiProperty } from '@nestjs/swagger';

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
}
