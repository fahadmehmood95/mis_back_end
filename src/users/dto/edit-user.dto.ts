import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class EditUserDto {
  @ApiProperty({ example: 'John' })
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  first_name: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  last_name: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email: string;

  @ApiProperty({ example: 2, description: 'role_id to assign' })
  @IsInt()
  role_id: number;

  @ApiPropertyOptional({ example: 10, description: 'district_id to assign' })
  @IsInt()
  @IsOptional()
  district_id?: number;

  @ApiPropertyOptional({ example: 'StrongPassword123!' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;
}
