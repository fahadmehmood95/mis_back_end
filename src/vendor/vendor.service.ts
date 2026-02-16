import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  DataSource,
  EntityManager,
  FindOptionsWhere,
  Not,
  QueryFailedError,
  QueryRunner,
  Repository,
} from 'typeorm';
import { unlink } from 'fs/promises';
import * as path from 'path';
import { GetVendorByIdResponseDto } from './dto/get-vendor-by-id-response.dto';

import { CreateVendorDto } from './dto/create-vendor.dto';
import { User } from '../users/entities/user.entity';
import { VendorDetails } from './entities/vendor-details.entity';
import { VendorDocs } from './entities/vendor-docs.entity';
import { MailService } from 'src/common/mail/mail.service';
import { ServiceUtility } from 'src/common/utils/service-utils.common';
import { GetVendorsFiltersDto } from './dto/get-vendors-filters.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from 'src/roles/entities/role.entity';
import { RoleName } from 'src/common/enums/enums';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { VendorMedicine } from 'src/vendor-medicines/entities/vendor-medicines.entity';
import { GetVendorMedicinesQueryDto } from './dto/get-vendor-medicine.dto';
import { ReplaceVendorMedicinesDto } from 'src/vendor-medicines/dto/create-vendor-medicines.dto';
import { ProcurementOrder } from 'src/procurement_order/entities/procurement-order.entity';
import { GetVendorProcurementOrdersDto } from './dto/get-vendor-procurement-orders.dto';
import { successResponse } from 'src/common/utils/response.util';

const CONTRACT_YEAR_REGEX = /^\d{4}-\d{4}$/;

function parseFiscalYear(contractYear: string) {
  if (!CONTRACT_YEAR_REGEX.test(contractYear)) {
    throw new BadRequestException('contractYear must be YYYY-YYYY');
  }
  const [s, e] = contractYear.split('-').map(Number);
  if (e !== s + 1) throw new BadRequestException('Invalid fiscal year range');

  const start = new Date(Date.UTC(s, 6, 1));
  const end = new Date(Date.UTC(e, 5, 30));
  return { start, end };
}

@Injectable()
export class VendorService {
  private readonly logger = new Logger(VendorService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly mailService: MailService,
    private readonly serviceUtility: ServiceUtility,

    @InjectRepository(VendorDetails)
    private readonly vendorRepo: Repository<VendorDetails>,

    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,

    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,

    @InjectRepository(ProcurementOrder)
    private readonly procurementOrderRepo: Repository<ProcurementOrder>,
  ) {}

  async createVendor(dto: CreateVendorDto, documents: Express.Multer.File[]) {
    await this.validatePayload(dto);

    if (!documents || documents.length === 0) {
      throw new BadRequestException('Uploaded documents have no storage path');
    }

    const uploaded = documents.map((doc) => {
      if (!doc?.path) {
        throw new BadRequestException(
          'One of the uploaded documents has no storage path',
        );
      }

      const absPath = doc.path.replace(/\\/g, '/');
      const documentPathForDb = this.toUploadsRelative(absPath);

      return { doc, absPath, documentPathForDb };
    });

    const { rawPassword, hashedPassword } =
      await this.serviceUtility.generateRandomPassword();

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let savedUser: User;
    let savedVendor: VendorDetails;
    let savedDocs: VendorDocs[] = [];

    const role = await this.roleRepo.findOne({
      where: {
        name: RoleName.VENDOR,
      },
    });

    if (!role) {
      throw new NotFoundException('Role for vendor not found');
    }

    try {
      const user = queryRunner.manager.create(User, {
        first_name: dto.firstName,
        last_name: dto.lastName,
        email: dto.email,
        password: hashedPassword,
        role: role,
      });
      savedUser = await queryRunner.manager.save(User, user);
      const vendor = queryRunner.manager.create(VendorDetails, {
        userId: savedUser.id,
        cnic: dto.cnic,
        firstName: dto.firstName,
        lastName: dto.lastName,
        companyName: dto.companyName,
        licenseRegistrationNo: dto.licenseRegistrationNo,
        taxNtnNo: dto.taxNtnNo,
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        address: dto.address,
        bankAccountDetails: dto.bankAccountDetails,
      } as VendorDetails);
      savedVendor = await queryRunner.manager.save(VendorDetails, vendor);

      const docEntities = uploaded.map(({ doc, documentPathForDb }) =>
        queryRunner.manager.create(VendorDocs, {
          user: savedUser,
          documentName: doc.originalname,
          documentPath: documentPathForDb,
        }),
      );

      savedDocs = await queryRunner.manager.save(VendorDocs, docEntities);

      await queryRunner.commitTransaction();
    } catch (err: any) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }

      await Promise.all(uploaded.map((u) => this.safeUnlink(u.absPath)));

      this.logger.error(
        `Failed to create vendor: ${err?.message ?? err}`,
        err?.stack,
      );

      throw new InternalServerErrorException(
        'Failed to create vendor (rolled back)',
      );
    } finally {
      await queryRunner.release();
    }

    try {
      await this.mailService.sendVendorWelcomeEmail(
        dto.email,
        `${dto.firstName} ${dto.lastName}`,
        rawPassword,
      );
    } catch (err: any) {
      this.logger.error(
        `Vendor created but email failed: ${err?.message ?? err}`,
        err?.stack,
        err,
      );
    }

    return {
      message: 'Vendor created',
      userId: savedUser.id,
      vendorId: savedVendor.id,
      documents: savedDocs.map((d) => ({
        id: d.id,
        name: d.documentName,
        path: d.documentPath,
      })),
    };
  }

  async getVendorsWithFilters(filters: GetVendorsFiltersDto) {
    const {
      taxNtnNo,
      firstName,
      lastName,
      email,
      licenseRegistrationNo,
      page = 1,
      limit = 20,
    } = filters;

    const qb = this.usersRepo
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.vendorDetails', 'vd')
      .leftJoinAndSelect('u.documents', 'd')
      .where('vd.id IS NOT NULL');

    if (taxNtnNo) {
      qb.andWhere('vd.taxNtnNo ILIKE :taxNtnNo', { taxNtnNo: `%${taxNtnNo}%` });
    }

    if (licenseRegistrationNo) {
      qb.andWhere('vd.licenseRegistrationNo ILIKE :licenseRegistrationNo', {
        licenseRegistrationNo: `%${licenseRegistrationNo}%`,
      });
    }

    if (firstName) {
      qb.andWhere('u.first_name ILIKE :firstName', {
        firstName: `%${firstName}%`,
      });
    }

    if (lastName) {
      qb.andWhere('u.last_name ILIKE :lastName', { lastName: `%${lastName}%` });
    }

    if (email) {
      qb.andWhere('u.email ILIKE :email', { email: `%${email}%` });
    }

    qb.orderBy('u.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    qb.distinct(true);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private async safeUnlink(p: string) {
    await unlink(p);
  }

  private toUploadsRelative(absPath: string) {
    const marker = '/uploads/vendor-docs/';
    const i = absPath.lastIndexOf(marker);
    if (i >= 0) return absPath.slice(i + 1);
    return path.posix.join('uploads/vendor-docs', path.posix.basename(absPath));
  }

  async updateVendor(
    vendorId: number,
    dto: UpdateVendorDto,
    documents?: Express.Multer.File[],
  ) {
    await this.validatePayload(dto, vendorId);

    const uploaded =
      documents?.map((doc) => {
        if (!doc?.path) {
          throw new BadRequestException(
            'One of the uploaded documents has no storage path',
          );
        }
        const absPath = doc.path.replace(/\\/g, '/');
        return { doc, absPath };
      }) ?? [];

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const vendor = await queryRunner.manager.findOne(VendorDetails, {
        where: { id: vendorId },
      });
      if (!vendor) throw new NotFoundException('Vendor not found');

      if (dto.cnic !== undefined) vendor.cnic = dto.cnic;
      if (dto.firstName !== undefined) vendor.firstName = dto.firstName;
      if (dto.lastName !== undefined) vendor.lastName = dto.lastName;
      if (dto.companyName !== undefined) vendor.companyName = dto.companyName;
      if (dto.licenseRegistrationNo !== undefined)
        vendor.licenseRegistrationNo = dto.licenseRegistrationNo;
      if (dto.taxNtnNo !== undefined) vendor.taxNtnNo = dto.taxNtnNo;
      if (dto.phoneNumber !== undefined) vendor.phoneNumber = dto.phoneNumber;
      if (dto.email !== undefined) vendor.email = dto.email;
      if (dto.address !== undefined) vendor.address = dto.address;
      if (dto.bankAccountDetails !== undefined)
        vendor.bankAccountDetails = dto.bankAccountDetails;

      await queryRunner.manager.save(VendorDetails, vendor);

      if (vendor.userId) {
        const user = await queryRunner.manager.findOne(User, {
          where: { id: vendor.userId },
        });

        if (user) {
          if (dto.firstName !== undefined) user.first_name = dto.firstName;
          if (dto.lastName !== undefined) user.last_name = dto.lastName;
          if (dto.email !== undefined) user.email = dto.email;
          await queryRunner.manager.save(User, user);
        }
      }

      if (uploaded.length > 0) {
        for (const { doc } of uploaded) {
          await this.attachDocument(queryRunner, vendor, doc);
        }
      }

      const updatedVendor = await queryRunner.manager.findOne(User, {
        where: { id: vendor.id },
        relations: { documents: true },
      });

      await queryRunner.commitTransaction();

      return {
        message: 'Vendor updated',
        data: updatedVendor,
      };
    } catch (err: any) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }

      await Promise.all(uploaded.map((u) => this.safeUnlink(u.absPath)));

      this.logger.error(
        `Failed to update vendor: ${err?.message ?? err}`,
        err?.stack,
      );
      throw new InternalServerErrorException(
        'Failed to update vendor (rolled back)',
      );
    } finally {
      await queryRunner.release();
    }
  }

  private async attachDocument(
    queryRunner: QueryRunner,
    vendor: VendorDetails,
    document: Express.Multer.File,
  ): Promise<VendorDocs> {
    const absPath = document.path.replace(/\\/g, '/');

    const documentPathForDb = this.toUploadsRelative(absPath);
    const doc = queryRunner.manager.create(VendorDocs, {
      vendor,
      documentName: document.originalname,
      documentPath: documentPathForDb,
    });

    return queryRunner.manager.save(VendorDocs, doc);
  }

  async deleteVendorDocs(vendorId: number, docId?: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const absPathsToDelete: string[] = [];

    try {
      const vendor = await queryRunner.manager.findOne(VendorDetails, {
        where: { id: vendorId },
      });

      if (!vendor) throw new NotFoundException('Vendor not found');

      let docs: VendorDocs[] = [];

      if (docId !== undefined) {
        const one = await queryRunner.manager.findOne(VendorDocs, {
          where: {
            id: docId,
            user: { id: vendorId },
          },
          relations: ['vendor'],
        });

        if (!one)
          throw new NotFoundException('Document not found for this vendor');
        docs = [one];
      } else {
        docs = await queryRunner.manager.find(VendorDocs, {
          where: { user: { id: vendorId } },
          relations: ['vendor'],
        });
      }

      if (docs.length === 0) {
        await queryRunner.commitTransaction();
        return {
          message: 'No docs found for vendor',
          vendor_id: vendorId,
          deleted_count: 0,
        };
      }

      for (const d of docs) {
        const absPath = path.join(
          process.cwd(),
          'uploads',
          'vendor-docs',
          path.basename(d.documentPath),
        );
        absPathsToDelete.push(absPath);

        await queryRunner.manager.remove(VendorDocs, d);
      }

      await queryRunner.commitTransaction();

      for (const abs of absPathsToDelete) {
        await this.safeUnlink(abs);
      }
    } catch (err: any) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }

      this.logger.error(
        `Failed to delete vendor docs: ${err?.message ?? err}`,
        err?.stack,
      );
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async validatePayload(
    dto: UpdateVendorDto | CreateVendorDto,
    vendorId?: number,
  ): Promise<void> {
    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException('No fields provided');
    }

    const email = dto.email?.trim().toLowerCase();
    if (!email) return;

    const where = vendorId ? { email, id: Not(vendorId) } : { email };

    const existingVendor = await this.vendorRepo.findOne({
      where,
      select: ['id', 'email'],
    });

    if (existingVendor) {
      throw new ConflictException('Email is already in use');
    }
  }

  async getVendorById(vendorId: number): Promise<GetVendorByIdResponseDto> {
    const vendor = await this.usersRepo.findOne({
      where: { id: vendorId },
      relations: {
        documents: true,
        vendorDetails: true,
      },
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor with id ${vendorId} not found`);
    }

    return GetVendorByIdResponseDto.fromEntity(vendor);
  }

  async replaceAllForYear(
    vendorId: number,
    dto: {
      contractYear: string;
      items: Array<{
        medicineId: number;
        variantId: number;
        unitPrice: number;
      }>;
    },
  ) {
    this.ensureNonEmpty(dto.items);

    return this.dataSource.transaction(async (manager) => {
      const { start, end } = parseFiscalYear(dto.contractYear);

      await this.deleteExistingForYear(manager, vendorId, dto.contractYear);

      const entities = this.buildEntities(
        manager,
        vendorId,
        dto.contractYear,
        start,
        end,
        dto.items,
      );

      try {
        const saved = await manager
          .getRepository(VendorMedicine)
          .save(entities);
        return { replaced: true, count: saved.length, data: saved };
      } catch (e) {
        this.rethrowIfUniqueViolation(e);
        throw e;
      }
    });
  }

  private ensureNonEmpty(items: any[]) {
    if (!items || items.length === 0) {
      throw new BadRequestException('items cannot be empty');
    }
  }

  private async deleteExistingForYear(
    manager: EntityManager,
    vendorId: number,
    contractYear: string,
  ) {
    await manager
      .getRepository(VendorMedicine)
      .delete({ userId: vendorId, contractYear });
  }

  private buildEntities(
    manager: EntityManager,
    userId: number,
    contractYear: string,
    start: Date,
    end: Date,
    items: Array<{ medicineId: number; variantId: number; unitPrice: number }>,
  ) {
    const seen = new Set<string>();
    for (const i of items) {
      const key = `${i.medicineId}:${i.variantId}`;
      if (seen.has(key)) {
        throw new BadRequestException(
          `Duplicate item in request: medicineId=${i.medicineId}, variantId=${i.variantId}`,
        );
      }
      seen.add(key);
    }

    const repo = manager.getRepository(VendorMedicine);
    return items.map((i) =>
      repo.create({
        userId,
        medicineId: i.medicineId,
        variantId: i.variantId,
        unitPrice: i.unitPrice,
        contractYear,
        contractStartDate: start,
        contractEndDate: end,
      }),
    );
  }

  private rethrowIfUniqueViolation(e: unknown) {
    if (e instanceof QueryFailedError) {
      const err: any = e;
      if (err?.code === '23505') {
        throw new ConflictException(
          'Duplicate entry violates unique constraint (vendorId + medicineId + variantId + contractYear)',
        );
      }
    }
  }

  async createForYear(vendorId: number, dto: ReplaceVendorMedicinesDto) {
    this.ensureNonEmpty(dto.items);
    const { start, end } = parseFiscalYear(dto.contractYear);
    return this.dataSource.transaction(async (manager) => {
      const exists = await this.anyExistsForYear(
        manager,
        vendorId,
        dto.contractYear,
      );
      if (exists) {
        throw new ConflictException(
          'Rates already exist for this vendor and contract year',
        );
      }
      const entities = this.buildEntities(
        manager,
        vendorId,
        dto.contractYear,
        start,
        end,
        dto.items,
      );

      try {
        const saved = await manager
          .getRepository(VendorMedicine)
          .save(entities);
        return { created: true, count: saved.length, data: saved };
      } catch (e) {
        this.rethrowIfUniqueViolation(e);
        throw e;
      }
    });
  }

  async deleteForYear(vendorId: number, contractYear: string) {
    parseFiscalYear(contractYear);

    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(VendorMedicine);

      const any = await this.anyExistsForYear(manager, vendorId, contractYear);
      if (!any) {
        throw new NotFoundException(
          'No vendor medicine rates found for this vendor and contract year',
        );
      }

      const result = await repo.delete({ userId: vendorId, contractYear });
      return { deleted: true, count: result.affected ?? 0 };
    });
  }

  async getVendorMedicines(query: GetVendorMedicinesQueryDto) {
    const { vendorId, page = 1, limit = 10 } = query;

    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(VendorMedicine);

      const where: FindOptionsWhere<VendorMedicine> | undefined = vendorId
        ? { userId: vendorId }
        : undefined;

      const [data, total] = await repo.findAndCount({
        where,
        skip: (page - 1) * limit,
        take: limit,
        order: { createdAt: 'DESC' },
      });

      return {
        data,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    });
  }

  private async anyExistsForYear(
    manager: EntityManager,
    vendorId: number,
    contractYear: string,
  ) {
    const repo = manager.getRepository(VendorMedicine);
    const count = await repo.count({
      where: { userId: vendorId, contractYear },
    });
    return count > 0;
  }

  async getVendorProcurementOrders(
    vendorUserId: number,
    filters: GetVendorProcurementOrdersDto,
  ) {
    try {
      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      const qb = this.procurementOrderRepo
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

      return successResponse(data, message, 200, page, limit, count);
    } catch (err) {
      console.error('getVendorProcurementOrders failed:', err);
      throw err;
    }
  }
}
