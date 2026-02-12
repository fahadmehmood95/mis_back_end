import { ApiProperty } from '@nestjs/swagger';

export class VendorMedicineResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  medicineId: number;

  @ApiProperty()
  variantId: number;

  @ApiProperty()
  unitPrice: number;

  @ApiProperty({ example: '2025-2026' })
  contractYear: string;

  @ApiProperty({ type: String, format: 'date' })
  contractStartDate: Date;

  @ApiProperty({ type: String, format: 'date' })
  contractEndDate: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}
