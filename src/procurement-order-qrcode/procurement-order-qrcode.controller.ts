import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { ProcurementOrderQrCodeService } from './procurement-order-qrcode.service';
import { CreateQrCodeScanBatchDto } from './dto/create-qr-code-scan.dto';
import { VendorRoleGuard } from 'src/auth/guards/vendor-role.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { VendorDhoStoreKeeperRoleGuard } from 'src/auth/guards/vendor-dho-store-keeper-role.guard';

@ApiTags('Medicine QR Code')
@ApiBearerAuth()
@Controller('procurement-order-qrcode')
export class ProcurementOrderQrCodeController {
  constructor(
    private readonly medicineQrCodeService: ProcurementOrderQrCodeService,
  ) {}

  @Post('/:procurementOrderId')
  @UseGuards(VendorRoleGuard)
  @ApiOperation({
    summary: 'Submit a QR code scan for a procurement order medicine',
    description:
      'Validates that the procurement order belongs to the logged-in vendor and that the medicine/variant exists in the order details before saving.',
  })
  @ApiCreatedResponse({
    description: 'QR code scan record created successfully',
  })
  create(
    @Param('procurementOrderId', ParseIntPipe) procurementOrderId: number,
    @Body() dto: CreateQrCodeScanBatchDto,
    @CurrentUser() user: { sub: number },
  ) {
    return this.medicineQrCodeService.create(procurementOrderId, dto, user.sub);
  }

  @Get('/:procurementOrderId/medicines/:medicineId/variants/:variantId')
  @UseGuards(VendorDhoStoreKeeperRoleGuard)
  @ApiOperation({
    summary: 'Get QR code scans by procurement order, medicine and variant',
  })
  @ApiOkResponse({ description: 'QR code scan records retrieved successfully' })
  findByFilter(
    @Param('procurementOrderId', ParseIntPipe) procurementOrderId: number,
    @Param('medicineId', ParseIntPipe) medicineId: number,
    @Param('variantId', ParseIntPipe) variantId: number,
    @CurrentUser() user: { sub: number; role: string },
  ) {
    return this.medicineQrCodeService.findByFilter(
      procurementOrderId,
      medicineId,
      variantId,
      user,
    );
  }

  @Delete('/:procurementOrderQrcodeId')
  @UseGuards(VendorRoleGuard)
  @ApiOperation({
    summary:
      'Delete a QR code scan record by ID (only the creator vendor can delete)',
  })
  @ApiNoContentResponse({
    description: 'QR code scan record deleted successfully',
  })
  remove(
    @Param('procurementOrderQrcodeId', ParseIntPipe)
    procurementOrderQrcodeId: number,
    @CurrentUser() user: { sub: number },
  ) {
    return this.medicineQrCodeService.remove(
      procurementOrderQrcodeId,
      user.sub,
    );
  }
}
