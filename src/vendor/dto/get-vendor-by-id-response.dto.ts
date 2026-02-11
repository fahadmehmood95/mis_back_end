import { ApiProperty } from '@nestjs/swagger';

export class GetVendorByIdDocumentDto {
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

export class GetVendorByIdResponseDto {
  @ApiProperty({ example: 4 })
  id: number;

  @ApiProperty({ example: 6 })
  misUserId: number;

  @ApiProperty({ example: 'string' })
  cnic: string;

  @ApiProperty({ example: 'string' })
  firstName: string;

  @ApiProperty({ example: 'string' })
  lastName: string;

  @ApiProperty({ example: 'string' })
  companyName: string;

  @ApiProperty({ example: 'string' })
  licenseRegistrationNo: string;

  @ApiProperty({ example: 'string' })
  taxNtnNo: string;

  @ApiProperty({ example: 'string' })
  phoneNumber: string;

  @ApiProperty({ example: 'string@gmail.com' })
  email: string;

  @ApiProperty({ example: 'string' })
  address: string;

  @ApiProperty({ example: 'string' })
  bankAccountDetails: string;

  @ApiProperty({ type: () => [GetVendorByIdDocumentDto] })
  documents: GetVendorByIdDocumentDto[];
}
