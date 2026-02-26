import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProcurementOrder } from 'src/procurement_order/entities/procurement-order.entity';
import { ProcurementOrderDetails } from 'src/procurement_order/entities/procurement-order-details.entity';
import { CreateQrCodeScanBatchDto } from './dto/create-qr-code-scan.dto';
import { ProcurementOrderQrCodeScan } from './entities/procurement-order-qrcode.entity';
import { User } from 'src/users/entities/user.entity';
import { RoleName } from 'src/common/enums/enums';

@Injectable()
export class ProcurementOrderQrCodeService {
  private readonly logger = new Logger(ProcurementOrderQrCodeService.name);

  constructor(
    @InjectRepository(ProcurementOrderQrCodeScan)
    private readonly qrCodeRepo: Repository<ProcurementOrderQrCodeScan>,

    @InjectRepository(ProcurementOrder)
    private readonly orderRepo: Repository<ProcurementOrder>,

    @InjectRepository(ProcurementOrderDetails)
    private readonly orderDetailsRepo: Repository<ProcurementOrderDetails>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(
    procurementOrderId: number,
    dto: CreateQrCodeScanBatchDto,
    vendorUserId: number,
  ) {
    this.logger.log(
      `Creating QR code scans for procurementOrderId=${procurementOrderId}, vendorUserId=${vendorUserId}, items=${dto.items.length}`,
    );

    try {
      // Build map: "medicineId-variantId" → aggregated quantity + metadata
      const quantityMap = new Map<
        string,
        { totalQuantity: number; medicineId: number; variantId: number }
      >();

      for (const item of dto.items) {
        const key = `${item.medicineId}-${item.variantId}`;
        const existing = quantityMap.get(key);
        if (existing) {
          existing.totalQuantity += item.quantity;
        } else {
          quantityMap.set(key, {
            totalQuantity: item.quantity,
            medicineId: item.medicineId,
            variantId: item.variantId,
          });
        }
      }

      // Validate each unique medicineId+variantId with its aggregated quantity
      await Promise.all(
        [...quantityMap.values()].map(
          ({ totalQuantity, medicineId, variantId }) =>
            this.validatePayload(
              procurementOrderId,
              medicineId,
              variantId,
              vendorUserId,
              totalQuantity,
            ),
        ),
      );

      const records = dto.items.map((item) => {
        const record = new ProcurementOrderQrCodeScan();
        record.procurementOrderId = procurementOrderId;
        record.medicineId = item.medicineId;
        record.variantId = item.variantId;
        record.qrCodeByDhoStorekeeper = null;
        record.dhoStoreKeeperId = null;
        record.qrCodeByVendor = item.qrCodeByVendor ?? null;
        record.vendorId = vendorUserId;
        record.quantity = item.quantity;
        record.quantityType = item.quantityType;
        return record;
      });

      const saved = await this.qrCodeRepo.save(records);
      this.logger.log(
        `Successfully saved ${saved.length} QR code scan(s) for procurementOrderId=${procurementOrderId}`,
      );
      return saved;
    } catch (error) {
      this.logger.error(
        `Failed to create QR code scans for procurementOrderId=${procurementOrderId}`,
        error instanceof Error ? error.stack : error,
      );
      throw error;
    }
  }

  async remove(procurementOrderQrcodeId: number, vendorUserId: number) {
    const record = await this.qrCodeRepo.findOne({
      where: { id: procurementOrderQrcodeId },
    });

    if (!record) {
      throw new BadRequestException(
        `QR code scan record ${procurementOrderQrcodeId} not found`,
      );
    }

    if (record.vendorId !== vendorUserId) {
      throw new ForbiddenException(
        `You are not authorized to delete this QR code scan record`,
      );
    }

    return this.qrCodeRepo.remove(record);
  }

  async findByFilter(
    procurementOrderId: number,
    medicineId: number,
    variantId: number,
    currentUser: { sub: number; role: string },
  ) {
    if (currentUser.role === RoleName.ADMIN) {
      return this.qrCodeRepo.find({
        where: { procurementOrderId, medicineId, variantId },
      });
    }

    if (currentUser.role === RoleName.VENDOR) {
      return this.qrCodeRepo.find({
        where: {
          procurementOrderId,
          medicineId,
          variantId,
          vendorId: currentUser.sub,
        },
      });
    }

    if (currentUser.role === RoleName.STORE_KEEPER) {
      const [storeKeeper, order] = await Promise.all([
        this.userRepo.findOne({ where: { id: currentUser.sub } }),
        this.orderRepo.findOne({ where: { id: procurementOrderId } }),
      ]);

      if (!order) {
        throw new BadRequestException(
          `Procurement order ${procurementOrderId} not found`,
        );
      }

      if (!storeKeeper || storeKeeper.district_id !== order.districtId) {
        throw new ForbiddenException(
          `You are not authorized to view QR codes for this procurement order`,
        );
      }
    }

    return this.qrCodeRepo.find({
      where: { procurementOrderId, medicineId, variantId },
    });
  }

  private async validatePayload(
    procurementOrderId: number,
    medicineId: number,
    variantId: number,
    vendorUserId: number,
    quantity: number,
  ): Promise<void> {
    const order = await this.orderRepo.findOne({
      where: { id: procurementOrderId, userId: vendorUserId },
    });

    if (!order) {
      throw new BadRequestException(
        `Procurement order ${procurementOrderId} not found or does not belong to this vendor`,
      );
    }

    const detail = await this.orderDetailsRepo.findOne({
      where: {
        procurementOrderId,
        medicineId,
        medicineVariantId: variantId,
      },
    });

    if (!detail) {
      throw new BadRequestException(
        `No order detail found for medicineId ${medicineId} and variantId ${variantId} in order ${procurementOrderId}`,
      );
    }

    const result = await this.qrCodeRepo
      .createQueryBuilder('qr')
      .select('COALESCE(SUM(qr.quantity), 0)', 'total')
      .where('qr.procurementOrderId = :procurementOrderId', {
        procurementOrderId,
      })
      .andWhere('qr.medicineId = :medicineId', { medicineId })
      .andWhere('qr.variantId = :variantId', { variantId })
      .getRawOne<{ total: string }>();

    const scannedSoFar = parseInt(result?.total ?? '0', 10);

    if (scannedSoFar >= detail.quantity) {
      throw new ConflictException(
        `QR codes already fully added for medicineId ${medicineId}, variantId ${variantId} in order ${procurementOrderId}`,
      );
    }

    if (quantity !== detail.quantity) {
      throw new ConflictException(
        `Batch quantity (${quantity}) does not match ordered quantity (${detail.quantity}) for medicineId ${medicineId}, variantId ${variantId}`,
      );
    }
  }
}
