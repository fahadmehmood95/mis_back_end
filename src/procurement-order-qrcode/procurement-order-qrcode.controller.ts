import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { ProcurementOrderQrCodeService } from './procurement-order-qrcode.service';
import {
  CreateQrCodeScanBatchDto,
  UpdateQrCodeByDhoDto,
} from './dto/create-qr-code-scan.dto';
import { VendorRoleGuard } from 'src/auth/guards/vendor-role.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { VendorDhoStoreKeeperRoleGuard } from 'src/auth/guards/vendor-dho-store-keeper-role.guard';
import { DhoOrStoreKeeperRoleGuard } from 'src/auth/guards/dho-or-store-keeper-role.guard';

@ApiTags('Medicine QR Code')
@ApiBearerAuth()
@Controller('procurement-order-qrcode')
export class ProcurementOrderQrCodeController {
  constructor(
    private readonly medicineQrCodeService: ProcurementOrderQrCodeService,
  ) {}

  @Post('po/:procurementOrderId')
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
    return this.medicineQrCodeService.create(
      procurementOrderId,
      dto,
      (user as any).userId,
    );
  }

  @Get('po/:procurementOrderId/medicines/:medicineId/variants/:variantId')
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

  @Delete('po/:procurementOrderId/qrcode/:procurementOrderQrcodeId')
  @UseGuards(VendorRoleGuard)
  @ApiOperation({
    summary:
      'Delete a QR code scan record by ID (only the vendor who owns the procurement order can delete)',
  })
  @ApiParam({ name: 'procurementOrderId', type: Number, example: 1 })
  @ApiParam({ name: 'procurementOrderQrcodeId', type: Number, example: 1 })
  @ApiNoContentResponse({
    description: 'QR code scan record deleted successfully',
  })
  remove(
    @Param('procurementOrderId', ParseIntPipe) procurementOrderId: number,
    @Param('procurementOrderQrcodeId', ParseIntPipe)
    procurementOrderQrcodeId: number,
    @CurrentUser() user: { sub: number },
  ) {
    return this.medicineQrCodeService.remove(
      procurementOrderId,
      procurementOrderQrcodeId,
      (user as any).userId,
    );
  }

  @Patch('po/:procurementOrderId/qrcode/:procurementOrderQrcodeId')
  @UseGuards(DhoOrStoreKeeperRoleGuard)
  @ApiOperation({
    summary: 'Set DHO/store keeper QR code on a scan record',
    description:
      'Updates qrCodeByDhoStorekeeper on the record and stamps dhoStoreKeeperId and updatedBy with the logged-in user.',
  })
  @ApiParam({ name: 'procurementOrderId', type: Number, example: 1 })
  @ApiParam({ name: 'procurementOrderQrcodeId', type: Number, example: 1 })
  @ApiBody({ type: UpdateQrCodeByDhoDto })
  @ApiOkResponse({ description: 'QR code scan record updated successfully' })
  @ApiNotFoundResponse({ description: 'QR code scan record not found' })
  addQrcodeByDhoStoreKeeper(
    @Param('procurementOrderId', ParseIntPipe) procurementOrderId: number,
    @Param('procurementOrderQrcodeId', ParseIntPipe)
    procurementOrderQrcodeId: number,
    @Body() dto: UpdateQrCodeByDhoDto,
    @CurrentUser() user: { sub: number },
  ) {
    return this.medicineQrCodeService.updateQrCode(
      procurementOrderId,
      procurementOrderQrcodeId,
      dto,
      (user as any).userId,
    );
  }
}
