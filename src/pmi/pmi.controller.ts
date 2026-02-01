import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';

import { VendorService } from '../vendor/vendor.service';
import { CreateVendorDto } from '../vendor/dto/create-vendor.dto';
import { VendorDocInterceptor } from 'src/common/uploads/file-interceptors';
import { JwtPmiAuthGuard } from 'src/auth/guards/jwt-pmi-auth.guard';

@ApiTags('PMI')
@ApiBearerAuth()
@Controller('pmi')
export class PmiController {
  constructor(private readonly vendorService: VendorService) {}

  @Post('vendor')
  @UseGuards(JwtPmiAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        document: {
          type: 'string',
          format: 'binary',
          description:
            'Vendor registration document (PDF, JPG, PNG, DOC, DOCX)',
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
        'document',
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
    @UploadedFile() document?: Express.Multer.File,
  ) {
    if (!document) {
      throw new BadRequestException('document is required');
    }
    return this.vendorService.createVendor(dto, document);
  }
}
