import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsPositive,
  ValidateNested,
} from 'class-validator';

export class FacilityOrderItemDto {
  @ApiProperty({ example: 1, description: 'Medicine ID' })
  @IsInt()
  medicineId: number;

  @ApiProperty({ example: 2, description: 'Medicine variant ID' })
  @IsInt()
  variantId: number;

  @ApiProperty({ example: 10, description: 'Quantity (must be > 0)' })
  @IsInt()
  @IsPositive()
  quantity: number;
}

export class CreateFacilityOrderDto {
  @ApiProperty({ type: [FacilityOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => FacilityOrderItemDto)
  orders: FacilityOrderItemDto[];
}
