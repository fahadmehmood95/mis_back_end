import {
  IsEmail,
  IsString,
  MinLength,
  IsEnum,
  IsOptional,
  MaxLength,
  IsInt,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender, RoleName, UserStatus } from 'src/common/enums/enums';

export class RegisterDto {
  @ApiProperty({ example: 'John', description: 'First name of the user' })
  @IsString()
  @MaxLength(255)
  first_name: string;

  @ApiProperty({ example: 'Doe', description: 'Last name of the user' })
  @IsString()
  @MaxLength(255)
  last_name: string;

  @ApiProperty({
    example: 'john@example.com',
    description: 'Email of the user',
  })
  @IsEmail()
  @MaxLength(255)
  email: string;

  @ApiProperty({
    example: 'strongpassword',
    description: 'Password for authentication',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  @MaxLength(255)
  password: string;

  @ApiProperty({
    example: RoleName.VENDOR,
    description: 'Role name of the user',
    enum: RoleName,
  })
  @IsEnum(RoleName)
  role: RoleName;

  @ApiPropertyOptional({
    description: 'ID of the district (foreign key)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  district_id?: number;

  @ApiPropertyOptional({
    description: 'ID of the facility (foreign key)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  facility_id?: number;
}
