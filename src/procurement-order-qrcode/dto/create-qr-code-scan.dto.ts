import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MedicineQuantityType } from 'src/common/enums/enums';

export class CreateQrCodeScanDto {
  @ApiProperty({
    example: 5,
    description: 'Medicine ID from the order details',
  })
  @Type(() => Number)
  @IsInt()
  medicineId: number;

  @ApiProperty({ example: 2, description: 'Variant ID from the order details' })
  @Type(() => Number)
  @IsInt()
  variantId: number;

  @ApiPropertyOptional({
    example: 'QR-DHO-2025-001',
    description: 'QR code scanned by DHO storekeeper',
  })
  @IsOptional()
  @IsString()
  qrCodeByDhoStorekeeper?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'DHO storekeeper identifier',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  dhoStoreKeeperId?: number;

  @ApiPropertyOptional({
    example: 'QR-VENDOR-2025-001',
    description: 'QR code scanned by vendor',
  })
  @IsOptional()
  @IsString()
  qrCodeByVendor?: string;

  @ApiProperty({ example: 50, description: 'Quantity of medicine' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({
    enum: MedicineQuantityType,
    example: MedicineQuantityType.STRIP,
    description: 'Unit type of the quantity',
  })
  @IsEnum(MedicineQuantityType)
  quantityType: MedicineQuantityType;
}

export class CreateQrCodeScanBatchDto {
  @ApiProperty({ type: [CreateQrCodeScanDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQrCodeScanDto)
  items: CreateQrCodeScanDto[];
}

export class UpdateQrCodeByDhoDto {
  @ApiProperty({
    example: 'QR-DHO-2025-001',
    description: 'QR code scanned by DHO or store keeper',
  })
  @IsString()
  qrCodeByDhoStorekeeper: string;
}
