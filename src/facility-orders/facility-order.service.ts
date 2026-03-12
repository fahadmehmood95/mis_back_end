import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { FacilityOrder } from './entities/facility-order.entity';
import { FacilityOrderDetails } from './entities/facility-order-details.entity';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';
import { Facility } from 'src/facilities/entities/facility.entity';
import {
  CreateFacilityOrderDto,
  FacilityOrderItemDto,
} from './dto/create-facility-order.dto';
import { FacilityOrderStatus } from 'src/common/app.constants';
import { successResponse } from 'src/common/utils/response.util';
import { RoleName } from 'src/common/enums/enums';
import { HelperUtility } from 'src/common/utils/helper.util';

@Injectable()
export class FacilityOrderService {
  private readonly logger = new Logger(FacilityOrderService.name);

  constructor(
    @InjectRepository(FacilityOrder)
    private readonly facilityOrderRepo: Repository<FacilityOrder>,

    @InjectRepository(FacilityOrderDetails)
    private readonly facilityOrderDetailsRepo: Repository<FacilityOrderDetails>,

    @InjectRepository(Medicine)
    private readonly medicineRepo: Repository<Medicine>,

    @InjectRepository(MedicineVariant)
    private readonly medicineVariantRepo: Repository<MedicineVariant>,

    @InjectRepository(Facility)
    private readonly facilityRepo: Repository<Facility>,

    private readonly dataSource: DataSource,
  ) {}

  async create(
    dto: CreateFacilityOrderDto,
    userId: number,
    facilityId: number,
  ) {
    const facility = await this.facilityRepo.findOne({
      where: { id: facilityId },
      relations: ['district'],
    });

    if (!facility) {
      throw new NotFoundException(`Facility with ID ${facilityId} not found`);
    }

    if (!facility.district) {
      throw new BadRequestException(
        `Facility ${facilityId} has no district assigned`,
      );
    }

    await this.validateItems(dto.orders);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = this.facilityOrderRepo.create({
        facilityId,
        districtId: facility.district.id,
        orderStatus: FacilityOrderStatus.SENT_TO_DHO,
        orderNumber: '',
        createdById: userId,
      });

      const savedOrder = await this.generateOrderNumberAndSave(
        order,
        queryRunner,
      );

      const details = dto.orders.map((item) =>
        this.facilityOrderDetailsRepo.create({
          facilityOrderId: savedOrder.id,
          medicineId: item.medicineId,
          medicineVariantId: item.variantId,
          quantity: item.quantity,
        }),
      );

      await queryRunner.manager.save(FacilityOrderDetails, details);

      await queryRunner.commitTransaction();

      return successResponse(
        savedOrder,
        'Facility order created successfully',
        201,
      );
    } catch (err) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      this.logger.error('Facility order creation failed', err.stack);
      if (
        err instanceof NotFoundException ||
        err instanceof BadRequestException
      ) {
        throw err;
      }
      throw new InternalServerErrorException(
        'Facility order creation failed. Please try again.',
      );
    } finally {
      await queryRunner.release();
    }
  }

  async addOrderDetails(
    orderId: number,
    userId: number,
    dto: CreateFacilityOrderDto,
  ) {
    try {
      const order = await this.facilityOrderRepo.findOne({
        where: { id: orderId, createdById: userId },
      });

      if (!order) {
        throw new NotFoundException(
          `Facility order with ID ${orderId} not found or you are not the creator`,
        );
      }

      if (order.orderStatus !== FacilityOrderStatus.SENT_TO_DHO) {
        throw new ConflictException(
          `Order cannot be modified. Current status: "${order.orderStatus}"`,
        );
      }

      await this.validateItems(dto.orders);

      const details = dto.orders.map((item) =>
        this.facilityOrderDetailsRepo.create({
          facilityOrderId: orderId,
          medicineId: item.medicineId,
          medicineVariantId: item.variantId,
          quantity: item.quantity,
        }),
      );

      const saved = await this.facilityOrderDetailsRepo.save(details);

      return successResponse(saved, 'Order details added successfully', 200);
    } catch (err) {
      this.logger.error('Add order details failed', err.stack);
      if (
        err instanceof NotFoundException ||
        err instanceof BadRequestException ||
        err instanceof ConflictException
      )
        throw err;
      throw new InternalServerErrorException('Failed to add order details');
    }
  }

  async deleteOrderDetail(orderId: number, detailId: number) {
    try {
      const order = await this.facilityOrderRepo.findOne({
        where: { id: orderId },
      });
      if (!order) {
        throw new NotFoundException(
          `Facility order with ID ${orderId} not found`,
        );
      }

      const detail = await this.facilityOrderDetailsRepo.findOne({
        where: { id: detailId, facilityOrderId: orderId },
      });
      if (!detail) {
        throw new NotFoundException(
          `Order detail with ID ${detailId} not found for order ${orderId}`,
        );
      }

      await this.facilityOrderDetailsRepo.remove(detail);
    } catch (err) {
      this.logger.error('Delete order detail failed', err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to delete order detail');
    }
  }

  async findById(
    id: number,
    role: string,
    facilityId: number | null,
    districtId: number | null,
  ) {
    try {
      const order = await this.facilityOrderRepo.findOne({
        where: { id },
        relations: ['details'],
      });

      if (!order) {
        throw new NotFoundException(`Facility order with ID ${id} not found`);
      }

      if (
        role === RoleName.FACILITY_INCHARGE &&
        order.facilityId !== facilityId
      ) {
        throw new ForbiddenException('You do not have access to this order');
      } else if (
        (role === RoleName.DHO || role === RoleName.STORE_KEEPER) &&
        order.districtId !== districtId
      ) {
        throw new ForbiddenException('You do not have access to this order');
      }

      return successResponse(order, 'Facility order fetched successfully', 200);
    } catch (err) {
      this.logger.error('Facility order fetch by ID failed', err.stack);
      throw HelperUtility.generateException(
        err,
        'Failed to fetch facility order',
      );
    }
  }

  async findAll(
    role: string,
    facilityId: number | null,
    districtId: number | null,
  ) {
    try {
      const qb = this.facilityOrderRepo
        .createQueryBuilder('order')
        .orderBy('order.createdAt', 'DESC');

      if (role === RoleName.ADMIN) {
        // no filter — fetch all
      } else if (role === RoleName.FACILITY_INCHARGE) {
        qb.where('order.facilityId = :facilityId', { facilityId });
      } else {
        qb.where('order.districtId = :districtId', { districtId });
      }

      const [data, count] = await qb.getManyAndCount();

      const message =
        count === 0 ? 'No Data Found' : 'Facility orders fetched successfully';
      return successResponse(data, message, 200);
    } catch (err) {
      this.logger.error('Facility orders fetch failed', err.stack);
      throw new InternalServerErrorException('Failed to fetch facility orders');
    }
  }

  private static readonly DHO_STATUS_TRANSITION = new Map<
    FacilityOrderStatus,
    FacilityOrderStatus
  >([[FacilityOrderStatus.SENT_TO_DHO, FacilityOrderStatus.APPROVED_BY_DHO]]);

  private static readonly STORE_KEEPER_STATUS_TRANSITION = new Map<
    FacilityOrderStatus,
    FacilityOrderStatus
  >([
    [FacilityOrderStatus.APPROVED_BY_DHO, FacilityOrderStatus.IN_PREPARATION],
    [FacilityOrderStatus.IN_PREPARATION, FacilityOrderStatus.SENT_TO_FACILITY],
  ]);

  private static readonly FACILITY_INCHARGE_STATUS_TRANSITION = new Map<
    FacilityOrderStatus,
    FacilityOrderStatus
  >([
    [
      FacilityOrderStatus.SENT_TO_FACILITY,
      FacilityOrderStatus.RECEIVED_BY_FACILITY,
    ],
  ]);

  async updateOrderStatus(orderId: number, role: string) {
    try {
      const order = await this.facilityOrderRepo.findOne({
        where: { id: orderId },
      });

      if (!order) {
        throw new NotFoundException(
          `Facility order with ID ${orderId} not found`,
        );
      }

      const nextStatus = this.validateAndGetNextStatus(
        role,
        order.orderStatus as FacilityOrderStatus,
      );

      order.orderStatus = nextStatus;
      const saved = await this.facilityOrderRepo.save(order);
      return successResponse(saved, 'Order status updated successfully', 200);
    } catch (err) {
      this.logger.error('Update order status failed', err.stack);
      throw HelperUtility.generateException(
        err,
        'Failed to update order status',
      );
    }
  }

  private validateAndGetNextStatus(
    role: string,
    currentStatus: FacilityOrderStatus,
  ): FacilityOrderStatus {
    let transitionMap: Map<FacilityOrderStatus, FacilityOrderStatus>;

    if (role === RoleName.DHO) {
      transitionMap = FacilityOrderService.DHO_STATUS_TRANSITION;
    } else if (role === RoleName.STORE_KEEPER) {
      transitionMap = FacilityOrderService.STORE_KEEPER_STATUS_TRANSITION;
    } else if (role === RoleName.FACILITY_INCHARGE) {
      transitionMap = FacilityOrderService.FACILITY_INCHARGE_STATUS_TRANSITION;
    } else {
      throw new ForbiddenException(
        'Only DHO, Store Keeper, or Facility Incharge can update order status',
      );
    }

    const nextStatus = transitionMap.get(currentStatus);

    if (!nextStatus) {
      throw new ConflictException(
        `Order cannot be advanced. Current status "${currentStatus}" is not valid for this action.`,
      );
    }

    return nextStatus;
  }

  private async validateItems(items: FacilityOrderItemDto[]): Promise<void> {
    const medicineIds = [...new Set(items.map((i) => i.medicineId))];
    const variantIds = [...new Set(items.map((i) => i.variantId))];

    const medicines = await this.medicineRepo.find({
      where: { id: In(medicineIds) },
    });

    const foundMedicineIds = new Set(medicines.map((m) => m.id));
    for (const id of medicineIds) {
      if (!foundMedicineIds.has(id)) {
        throw new BadRequestException(`Medicine with ID ${id} not found`);
      }
    }

    const variants = await this.medicineVariantRepo.find({
      where: { id: In(variantIds) },
      relations: ['medicine'],
    });

    const variantMap = new Map(variants.map((v) => [v.id, v]));

    for (const item of items) {
      const variant = variantMap.get(item.variantId);
      if (!variant) {
        throw new BadRequestException(
          `Medicine variant with ID ${item.variantId} not found`,
        );
      }
      if ((variant.medicine as any).id !== item.medicineId) {
        throw new BadRequestException(
          `Variant ${item.variantId} does not belong to medicine ${item.medicineId}`,
        );
      }
      if (item.quantity <= 0) {
        throw new BadRequestException(
          `Quantity must be greater than 0 for medicine ${item.medicineId}`,
        );
      }
    }
  }

  private async generateOrderNumberAndSave(
    order: FacilityOrder,
    queryRunner: QueryRunner,
  ): Promise<FacilityOrder> {
    const saved = await queryRunner.manager.save(FacilityOrder, order);
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    saved.orderNumber = `FO-${datePart}-${saved.id}`;
    return queryRunner.manager.save(FacilityOrder, saved);
  }
}
