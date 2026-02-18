import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';

import { VendorService } from '../vendor/vendor.service';
import { CreateVendorDto } from '../vendor/dto/create-vendor.dto';
import { VendorDocInterceptor } from 'src/common/uploads/file-interceptors';
import { PmiRoleGuard } from 'src/auth/guards/pmi-role.guard';
import { JwtOrAuthGuard } from 'src/auth/jwt-or-auth.guard';

@ApiTags('PMI')
@ApiBearerAuth()
@UseGuards(JwtOrAuthGuard)
@Controller('pmi')
export class PmiController {
  constructor(private readonly vendorService: VendorService) {}

  @Post('vendor')
  @UseGuards(PmiRoleGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        documents: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description:
            'Vendor registration documents (PDF, JPG, PNG, DOC, DOCX)',
        },
        cnic: {
          type: 'string',
          example: '42101-9876543-2',
        },
        firstName: {
          type: 'string',
          example: 'Ali',
        },
        lastName: {
          type: 'string',
          example: 'Raza',
        },
        companyName: {
          type: 'string',
          example: 'Starline Traders',
        },
        licenseRegistrationNo: {
          type: 'string',
          example: 'LIC-2024-TR-00123',
        },
        taxNtnNo: {
          type: 'string',
          example: '6543210-9',
        },
        phoneNumber: {
          type: 'string',
          example: '+92-321-9876543',
        },
        email: {
          type: 'string',
          example: 'ali.raza@starlinetraders.pk',
        },
        address: {
          type: 'string',
          example: 'Office #12, 2nd Floor, Shahrah-e-Faisal, Karachi',
        },
        bankAccountDetails: {
          type: 'string',
          example: 'MCB Bank, Account No: 0987654321123, Branch: PECHS',
        },
      },
      required: [
        'documents',
        'cnic',
        'firstName',
        'lastName',
        'companyName',
        'licenseRegistrationNo',
        'taxNtnNo',
        'phoneNumber',
        'email',
        'address',
        'bankAccountDetails',
      ],
    },
  })
  @UseInterceptors(VendorDocInterceptor())
  async createVendor(
    @Body() dto: CreateVendorDto,
    @UploadedFiles() documents?: Express.Multer.File[],
  ) {
    if (!documents || documents.length === 0) {
      throw new BadRequestException('documents are required');
    }
    return this.vendorService.createVendor(dto, documents);
  }
}
