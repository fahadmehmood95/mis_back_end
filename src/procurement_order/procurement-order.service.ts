import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  LessThanOrEqual,
  MoreThanOrEqual,
  QueryRunner,
  Repository,
} from 'typeorm';
import { ProcurementOrder } from './entities/procurement-order.entity';
import { ProcurementOrderDetails } from './entities/procurement-order-details.entity';
import { VendorMedicine } from 'src/vendor-medicines/entities/vendor-medicines.entity';
import {
  ProcurementOrderRequestDto,
  CreateProcurementOrdersDto,
} from './dto/procurement-order-request.dto';
import { OrderProcurementStatus } from 'src/common/app.constants';
import { MedicineStore } from 'src/medicine-store/entities/medicine-store.entity';
import { ProcurementOrderQrCodeScan } from 'src/procurement-order-qrcode/entities/procurement-order-qrcode.entity';
import { GetProcurementOrdersFiltersDto } from './dto/get-procurement-orders-filters.dto';
import { GetVendorProcurementOrdersDto } from 'src/vendor/dto/get-vendor-procurement-orders.dto';
import { successResponse } from 'src/common/utils/response.util';
import { HelperUtility } from 'src/common/utils/helper.util';

@Injectable()
export class ProcurementOrderService {
  constructor(
    @InjectRepository(ProcurementOrder)
    private readonly orderRepo: Repository<ProcurementOrder>,

    @InjectRepository(ProcurementOrderDetails)
    private readonly orderDetailsRepo: Repository<ProcurementOrderDetails>,

    @InjectRepository(VendorMedicine)
    private readonly vendorMedicineRepo: Repository<VendorMedicine>,

    @InjectRepository(MedicineStore)
    private readonly medicineStoreRepo: Repository<MedicineStore>,

    @InjectRepository(ProcurementOrderQrCodeScan)
    private readonly qrCodeRepo: Repository<ProcurementOrderQrCodeScan>,

    private readonly dataSource: DataSource,
  ) {}

  async create(
    dto: CreateProcurementOrdersDto,
    createdById: number,
    districtId: number,
  ) {
    const ordersByUser = new Map<number, ProcurementOrderRequestDto[]>();

    for (const item of dto.orders) {
      const existing = ordersByUser.get(item.userId) ?? [];
      existing.push(item);
      ordersByUser.set(item.userId, existing);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const createdOrders: ProcurementOrder[] = [];

      for (const [userId, items] of ordersByUser) {
        const priceMap = await this.validateVendorMedicines(userId, items);

        const completionDate = new Date();
        completionDate.setDate(completionDate.getDate() + 30);

        const order = this.orderRepo.create({
          userId,
          districtId,
          orderStatus: OrderProcurementStatus.SENT_TO_VENDOR,
          orderNumber: '',
          createdById,
          completionDate,
        });

        const savedOrder = await this.generateNumberAndSave(order, queryRunner);

        await this.saveOrderDetails(
          savedOrder.id,
          items,
          priceMap,
          queryRunner,
        );

        createdOrders.push(savedOrder);
      }

      await queryRunner.commitTransaction();
      return createdOrders;
    } catch (err) {
      console.error('Procurement order creation failed:', err);
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    filters: GetProcurementOrdersFiltersDto,
    districtId?: number | null,
  ) {
    try {
      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      const qb = this.orderRepo
        .createQueryBuilder('order')
        .orderBy('order.createdAt', 'DESC');

      if (districtId) {
        qb.andWhere('order.districtId = :districtId', { districtId });
      }

      if (filters.orderNumber) {
        qb.andWhere('order.orderNumber ILIKE :orderNumber', {
          orderNumber: `%${filters.orderNumber}%`,
        });
      }

      if (filters.orderStatus) {
        qb.andWhere('order.orderStatus = :orderStatus', {
          orderStatus: filters.orderStatus,
        });
      }

      if (filters.userId) {
        qb.andWhere('order.userId = :userId', {
          userId: filters.userId,
        });
      }

      qb.skip(skip).take(limit);

      const [data, count] = await qb.getManyAndCount();

      const message =
        count === 0
          ? 'No Data Found'
          : 'Procurement orders fetched successfully';

      const mapped = data.map((o) => ({
        ...o,
        urgency: HelperUtility.computeUrgency(o.completionDate),
      }));
      return successResponse(mapped, message, 200, page, limit, count);
    } catch (err) {
      console.error('findAll failed:', err);
      throw err;
    }
  }

  async findById(id: number, createdById?: number) {
    const where: any = { id };
    if (createdById) {
      where.createdById = createdById;
    }

    const order = await this.orderRepo.findOne({
      where,
      relations: {
        details: {
          medicine: true,
          variant: true,
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Procurement order with id ${id} not found`);
    }

    return {
      ...order,
      urgency: HelperUtility.computeUrgency(order.completionDate),
    };
  }

  private async saveOrderDetails(
    orderId: number,
    items: ProcurementOrderRequestDto[],
    priceMap: Map<string, number>,
    queryRunner: QueryRunner,
  ): Promise<ProcurementOrderDetails[]> {
    const details = items.map((item) => {
      const key = `${item.medicineId}-${item.variantId}`;
      const unitPrice = priceMap.get(key)!;
      return this.orderDetailsRepo.create({
        procurementOrderId: orderId,
        medicineId: item.medicineId,
        medicineVariantId: item.variantId,
        unitPrice,
        quantity: item.quantity,
        totalPrice: unitPrice * item.quantity,
      });
    });

    return queryRunner.manager.save(this.orderDetailsRepo.target, details);
  }

  private async validateVendorMedicines(
    userId: number,
    items: ProcurementOrderRequestDto[],
  ): Promise<Map<string, number>> {
    const today = new Date();

    const vendorMedicines = await this.vendorMedicineRepo.find({
      where: items.map((item) => ({
        userId,
        medicineId: item.medicineId,
        variantId: item.variantId,
        contractStartDate: LessThanOrEqual(today),
        contractEndDate: MoreThanOrEqual(today),
      })),
    });

    const priceMap = new Map<string, number>();
    for (const vm of vendorMedicines) {
      priceMap.set(`${vm.medicineId}-${vm.variantId}`, vm.unitPrice);
    }

    // check if any invalid variant with medicine has been added. Server side validation
    for (const item of items) {
      const key = `${item.medicineId}-${item.variantId}`;
      if (!priceMap.has(key)) {
        throw new BadRequestException(
          `No active contract found for userId ${userId}, medicineId ${item.medicineId}, variantId ${item.variantId}`,
        );
      }
    }

    return priceMap;
  }

  async getUserProcurementOrders(
    vendorUserId: number,
    filters: GetVendorProcurementOrdersDto,
  ) {
    try {
      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      const qb = this.orderRepo
        .createQueryBuilder('order')
        .leftJoinAndSelect('order.details', 'details')
        .leftJoinAndSelect('details.medicine', 'medicine')
        .leftJoinAndSelect('details.variant', 'variant')
        .where('order.userId = :vendorUserId', { vendorUserId })
        .orderBy('order.createdAt', 'DESC');

      if (filters.orderNumber) {
        qb.andWhere('order.orderNumber ILIKE :orderNumber', {
          orderNumber: `%${filters.orderNumber}%`,
        });
      }

      if (filters.orderStatus) {
        qb.andWhere('order.orderStatus = :orderStatus', {
          orderStatus: filters.orderStatus,
        });
      }

      qb.skip(skip).take(limit);

      const [data, count] = await qb.getManyAndCount();

      const message =
        count === 0
          ? 'No Data Found'
          : 'Procurement orders fetched successfully';

      const mapped = data.map((o) => ({
        ...o,
        urgency: HelperUtility.computeUrgency(o.completionDate),
      }));
      return successResponse(mapped, message, 200, page, limit, count);
    } catch (err) {
      console.error('getUserProcurementOrders failed:', err);
      throw err;
    }
  }

  private static readonly DHO_STATUS_TRANSITION = new Map<
    OrderProcurementStatus,
    OrderProcurementStatus
  >([
    [
      OrderProcurementStatus.DISPATCHED_BY_VENDOR,
      OrderProcurementStatus.RECEIVED_BY_DHO,
    ],
    [
      OrderProcurementStatus.RECEIVED_BY_DHO,
      OrderProcurementStatus.GRN_GENERATED,
    ],
    [
      OrderProcurementStatus.GRN_GENERATED,
      OrderProcurementStatus.GRN_VERIFIED_APPROVED,
    ],
  ]);

  private static readonly VENDOR_STATUS_TRANSITION = new Map<
    OrderProcurementStatus,
    OrderProcurementStatus
  >([
    [
      OrderProcurementStatus.SENT_TO_VENDOR,
      OrderProcurementStatus.ACKNOWLEDGED_BY_VENDOR,
    ],
    [
      OrderProcurementStatus.ACKNOWLEDGED_BY_VENDOR,
      OrderProcurementStatus.IN_PREPARATION,
    ],
    [
      OrderProcurementStatus.IN_PREPARATION,
      OrderProcurementStatus.DISPATCHED_BY_VENDOR,
    ],
  ]);

  async advanceVendorOrderStatus(
    orderId: number,
    vendorUserId: number,
  ): Promise<ProcurementOrder> {
    try {
      const order = await this.orderRepo.findOne({
        where: { id: orderId, userId: vendorUserId },
      });

      if (!order) {
        throw new NotFoundException(
          `Procurement order with id ${orderId} not found for this vendor`,
        );
      }

      const nextStatus = ProcurementOrderService.VENDOR_STATUS_TRANSITION.get(
        order.orderStatus as OrderProcurementStatus,
      );

      if (!nextStatus) {
        throw new ConflictException(
          `Order is currently "${order.orderStatus}". It cannot be moved to the next status from vendor side.`,
        );
      }

      if (nextStatus === OrderProcurementStatus.DISPATCHED_BY_VENDOR) {
        await this.validateQrCodesBeforeDispatch(orderId);
      }

      order.orderStatus = nextStatus;
      return this.orderRepo.save(order);
    } catch (err) {
      console.error('advanceVendorOrderStatus failed:', err);
      throw err;
    }
  }

  private async validateQrCodesBeforeDispatch(orderId: number): Promise<void> {
    const details = await this.orderDetailsRepo.find({
      where: { procurementOrderId: orderId },
    });

    await Promise.all(
      details.map(async (detail) => {
        const result = await this.qrCodeRepo
          .createQueryBuilder('qr')
          .select('COALESCE(SUM(qr.quantity), 0)', 'total')
          .where('qr.procurementOrderId = :orderId', { orderId })
          .andWhere('qr.medicineId = :medicineId', {
            medicineId: detail.medicineId,
          })
          .andWhere('qr.variantId = :variantId', {
            variantId: detail.medicineVariantId,
          })
          .andWhere('qr.qrCodeByVendor IS NOT NULL')
          .getRawOne<{ total: string }>();

        const scanned = parseInt(result?.total ?? '0', 10);

        if (scanned !== detail.quantity) {
          throw new ConflictException(
            `QR code quantity mismatch for medicineId ${detail.medicineId}, variantId ${detail.medicineVariantId}: ` +
              `${scanned} scanned via vendor QR but ${detail.quantity} required before dispatching`,
          );
        }
      }),
    );
  }

  async updateStatusViaDho(
    orderId: number,
    updatedById: number,
  ): Promise<ProcurementOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await this.orderRepo.findOne({
        where: { id: orderId },
        relations: { details: true },
      });

      if (!order) {
        throw new NotFoundException(
          `Procurement order with id ${orderId} not found`,
        );
      }

      const nextStatus = ProcurementOrderService.DHO_STATUS_TRANSITION.get(
        order.orderStatus as OrderProcurementStatus,
      );

      if (!nextStatus) {
        throw new BadRequestException(
          `Order is currently "${order.orderStatus}". This status cannot be advanced via DHO.`,
        );
      }

      order.orderStatus = nextStatus;
      order.updatedBy = { id: updatedById } as any;
      const savedOrder = await queryRunner.manager.save(
        this.orderRepo.target,
        order,
      );

      if (nextStatus === OrderProcurementStatus.GRN_VERIFIED_APPROVED) {
        await this.upsertMedicineStore(order, queryRunner);
      }

      await queryRunner.commitTransaction();
      return savedOrder;
    } catch (err) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      console.error('updateStatusViaDho failed:', err);
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async upsertMedicineStore(
    order: ProcurementOrder,
    queryRunner: QueryRunner,
  ): Promise<void> {
    for (const detail of order.details) {
      const existing = await queryRunner.manager.findOne(
        this.medicineStoreRepo.target,
        {
          where: {
            medicineId: detail.medicineId,
            variantId: detail.medicineVariantId,
            districtId: order.districtId,
          },
        },
      );

      if (existing) {
        existing.medicineCount += detail.quantity;
        await queryRunner.manager.save(this.medicineStoreRepo.target, existing);
      } else {
        const newRecord = this.medicineStoreRepo.create({
          medicineId: detail.medicineId,
          variantId: detail.medicineVariantId,
          districtId: order.districtId,
          medicineCount: detail.quantity,
        });
        await queryRunner.manager.save(
          this.medicineStoreRepo.target,
          newRecord,
        );
      }
    }
  }

  private async generateNumberAndSave(
    order: ProcurementOrder,
    queryRunner: QueryRunner,
  ): Promise<ProcurementOrder> {
    const savedOrder = await queryRunner.manager.save(
      this.orderRepo.target,
      order,
    );

    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    savedOrder.orderNumber = `PO-${datePart}-${savedOrder.id}`;

    return queryRunner.manager.save(this.orderRepo.target, savedOrder);
  }
}
