import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/entities/user.entity';
import { VendorDocs } from 'src/vendor/entities/vendor-docs.entity';

export class GetVendorByIdDocumentDto {
  @ApiProperty({ example: 23 })
  id: number;

  @ApiProperty({ example: 4 })
  vendorId: number;

  @ApiProperty({ example: 'NC-Standard-Affidavit-A80.pdf' })
  documentName: string;

  @ApiProperty({
    example:
      'uploads/vendor-docs/1770767741509-c0869dc424d02-NC-Standard-Affidavit-A80.pdf',
  })
  documentPath: string;

  static fromEntity(doc: VendorDocs): GetVendorByIdDocumentDto {
    const dto = new GetVendorByIdDocumentDto();
    dto.id = doc.id;
    dto.vendorId = doc.userId;
    dto.documentName = doc.documentName;
    dto.documentPath = doc.documentPath;
    return dto;
  }
}

export class GetVendorByIdResponseDto {
  @ApiProperty({ example: 4 })
  id: number;

  @ApiProperty({ example: 6 })
  userId: number;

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

  static fromEntity(user: User): GetVendorByIdResponseDto {
    const dto = new GetVendorByIdResponseDto();
    const vendor = user.vendorDetails;
    dto.id = vendor?.id;
    dto.userId = vendor?.userId;
    dto.cnic = vendor?.cnic;
    dto.firstName = vendor?.firstName;
    dto.lastName = vendor?.lastName;
    dto.companyName = vendor?.companyName;
    dto.licenseRegistrationNo = vendor?.licenseRegistrationNo;
    dto.taxNtnNo = vendor?.taxNtnNo;
    dto.phoneNumber = vendor?.phoneNumber;
    dto.email = vendor?.email;
    dto.address = vendor?.address;
    dto.bankAccountDetails = vendor?.bankAccountDetails;
    dto.documents = (user.documents ?? []).map(
      GetVendorByIdDocumentDto.fromEntity,
    );
    return dto;
  }
}
