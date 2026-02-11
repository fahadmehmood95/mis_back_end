import { ApiProperty } from '@nestjs/swagger';

export class VendorDocDto {
  @ApiProperty({ example: 23 })
  id: number;

  @ApiProperty({ example: 4 })
  misVendorId: number;

  @ApiProperty({ example: 'NC-Standard-Affidavit-A80.pdf' })
  documentName: string;

  @ApiProperty({
    example:
      'uploads/vendor-docs/1770767741509-c0869dc424d02-NC-Standard-Affidavit-A80.pdf',
  })
  documentPath: string;
}

export class VendorListItemDto {
  @ApiProperty({ example: 4 })
  id: number;

  @ApiProperty({ example: 6 })
  misUserId: number;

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

  @ApiProperty({ example: 'Office #12, 2nd Floor, Shahrah-e-Faisal, Karachi' })
  address: string;

  @ApiProperty({
    example: 'MCB Bank, Account No: 0987654321123, Branch: PECHS',
  })
  bankAccountDetails: string;

  @ApiProperty({ type: () => [VendorDocDto] })
  documents: VendorDocDto[];
}

export class VendorListMetaDto {
  @ApiProperty({ example: 4 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 1 })
  totalPages: number;
}

export class VendorListResponseDto {
  @ApiProperty({ type: () => [VendorListItemDto] })
  data: VendorListItemDto[];

  @ApiProperty({ type: () => VendorListMetaDto })
  meta: VendorListMetaDto;
}
