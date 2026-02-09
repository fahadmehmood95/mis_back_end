import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateVendorDto {
  @ApiProperty({ example: '42101-9876543-2' })
  @IsString()
  @IsNotEmpty()
  cnic: string;

  @ApiProperty({ example: 'Ali' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Raza' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'Starline Traders' })
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @ApiProperty({ example: 'LIC-2024-TR-00123' })
  @IsString()
  @IsNotEmpty()
  licenseRegistrationNo: string;

  @ApiProperty({ example: '6543210-9' })
  @IsString()
  @IsNotEmpty()
  taxNtnNo: string;

  @ApiProperty({ example: '+92-321-9876543' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'ali.raza@starlinetraders.pk' })
  @IsEmail()
  @IsOptional()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Office #12, 2nd Floor, Shahrah-e-Faisal, Karachi' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({
    example: 'MCB Bank, Account No: 0987654321123, Branch: PECHS',
  })
  @IsString()
  @IsNotEmpty()
  bankAccountDetails: string;
}
