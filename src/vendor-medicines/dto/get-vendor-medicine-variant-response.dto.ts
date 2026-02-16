import { ApiProperty } from '@nestjs/swagger';

export class VendorDetailsResponseDto {
  @ApiProperty({ example: 4 })
  id: number;

  @ApiProperty({ example: 6 })
  userId: number;

  @ApiProperty({ example: '42101-9876543-2' })
  cnic: string;

  @ApiProperty({ example: 'Ali' })
  firstName: string;

  @ApiProperty({ example: 'Raza' })
  lastName: string;

  @ApiProperty({ example: 'Starline Traders' })
  companyName: string;

  @ApiProperty({ example: 'LIC-2024-TR-00123' })
  licenseRegistrationNo: string;

  @ApiProperty({ example: '6543210-9' })
  taxNtnNo: string;

  @ApiProperty({ example: '+92-321-9876543' })
  phoneNumber: string;

  @ApiProperty({ example: 'ali.raza@starlinetraders.pk' })
  email: string;

  @ApiProperty({ example: 'Office #12, Shahrah-e-Faisal, Karachi' })
  address: string;

  @ApiProperty({ example: 'MCB Bank, Account No: 0987...' })
  bankAccountDetails: string;
}

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 4 })
  total: number;

  @ApiProperty({ example: 1 })
  totalPages: number;

  @ApiProperty({ example: '2025-2026' })
  contractYear: string;
}

export class VendorsByMedicineVariantResponseDto {
  @ApiProperty({ type: [VendorDetailsResponseDto] })
  data: VendorDetailsResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto;
}
