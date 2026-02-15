import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ProcurementOrderRequestDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  userId: number;

  @ApiProperty({ example: 10 })
  @IsNumber()
  medicineId: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  variantId: number;

  @ApiProperty({ example: 150.5 })
  @IsNumber()
  unitPrice: number;

  @ApiProperty({ example: 100 })
  @IsNumber()
  quantity: number;
}

export class CreateProcurementOrdersDto {
  @ApiProperty({ type: [ProcurementOrderRequestDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcurementOrderRequestDto)
  orders: ProcurementOrderRequestDto[];
}
