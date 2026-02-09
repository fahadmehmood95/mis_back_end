import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, Not, QueryRunner, Repository } from 'typeorm';
import { unlink } from 'fs/promises';
import * as path from 'path';

import { CreateVendorDto } from './dto/create-vendor.dto';
import { User } from '../users/entities/user.entity';
import { MisVendor } from './entities/vendor.entity';
import { MisVendorDocs } from './entities/vendorDocs.entity';
import { MailService } from 'src/common/mail/mail.service';
import { ServiceUtility } from 'src/common/utils/service-utils.common';
import { GetVendorsFiltersDto } from './dto/get-vendors-filters.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from 'src/roles/entities/role.entity';
import { RoleName } from 'src/common/enums/enums';
import { UpdateVendorDto } from './dto/update-vendor.dto';

@Injectable()
export class VendorService {
  private readonly logger = new Logger(VendorService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly mailService: MailService,
    private readonly serviceUtility: ServiceUtility,

    @InjectRepository(MisVendor)
    private readonly vendorRepo: Repository<MisVendor>,

    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,

    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async createVendor(dto: CreateVendorDto, document: Express.Multer.File) {
    await this.validatePayload(dto);

    if (!document?.path) {
      throw new BadRequestException('Uploaded document has no storage path');
    }

    const absPath = document.path.replace(/\\/g, '/');
    const documentPathForDb = this.toUploadsRelative(absPath);

    const { rawPassword, hashedPassword } =
      await this.serviceUtility.generateRandomPassword();

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let savedUser: User;
    let savedVendor: MisVendor;
    let savedDoc: MisVendorDocs;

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
      const vendor = queryRunner.manager.create(MisVendor, {
        misUserId: savedUser.id,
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
      });
      savedVendor = await queryRunner.manager.save(MisVendor, vendor);
      const doc = queryRunner.manager.create(MisVendorDocs, {
        vendor: savedVendor,
        documentName: document.originalname,
        documentPath: documentPathForDb,
      });
      savedDoc = await queryRunner.manager.save(MisVendorDocs, doc);

      await queryRunner.commitTransaction();
    } catch (err: any) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }

      await this.safeUnlink(absPath);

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
      mis_user_id: savedUser.id,
      mis_vendor_id: savedVendor.id,
      doc_id: savedDoc.id,
      document: {
        name: savedDoc.documentName,
        path: savedDoc.documentPath,
      },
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

    const qb = this.vendorRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.documents', 'd');

    if (taxNtnNo) {
      qb.andWhere('v.taxNtnNo ILIKE :taxNtnNo', { taxNtnNo: `%${taxNtnNo}%` });
    }

    if (firstName) {
      qb.andWhere('v.firstName ILIKE :firstName', {
        firstName: `%${firstName}%`,
      });
    }

    if (lastName) {
      qb.andWhere('v.lastName ILIKE :lastName', { lastName: `%${lastName}%` });
    }

    if (email) {
      qb.andWhere('v.email ILIKE :email', { email: `%${email}%` });
    }

    if (licenseRegistrationNo) {
      qb.andWhere('v.licenseRegistrationNo ILIKE :licenseRegistrationNo', {
        licenseRegistrationNo: `%${licenseRegistrationNo}%`,
      });
    }

    qb.orderBy('v.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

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
    const marker = '/uploads/';
    const i = absPath.lastIndexOf(marker);
    if (i >= 0) return absPath.slice(i + 1);
    return path.posix.join('uploads', path.posix.basename(absPath));
  }

  async updateVendor(
    vendorId: number,
    dto: UpdateVendorDto,
    document?: Express.Multer.File,
  ) {
    await this.validatePayload(dto);

    if (document && !document.path) {
      throw new BadRequestException('Uploaded document has no storage path');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let newlyUploadedAbsPath: string | null = null;

    let savedDoc: MisVendorDocs | null = null;

    try {
      const vendor = await queryRunner.manager.findOne(MisVendor, {
        where: { id: vendorId },
      });
      if (!vendor) throw new NotFoundException('Vendor not found');

      vendor.cnic = dto.cnic;
      vendor.firstName = dto.firstName;
      vendor.lastName = dto.lastName;
      vendor.companyName = dto.companyName;
      vendor.licenseRegistrationNo = dto.licenseRegistrationNo;
      vendor.taxNtnNo = dto.taxNtnNo;
      vendor.phoneNumber = dto.phoneNumber;
      vendor.email = dto.email;
      vendor.address = dto.address;
      vendor.bankAccountDetails = dto.bankAccountDetails;

      await queryRunner.manager.save(MisVendor, vendor);

      if (vendor.misUserId) {
        const user = await queryRunner.manager.findOne(User, {
          where: { id: vendor.misUserId },
        });

        if (user) {
          user.first_name = dto.firstName;
          user.last_name = dto.lastName;
          user.email = dto.email;
          await queryRunner.manager.save(User, user);
        }
      }
      if (document) {
        savedDoc = await this.attachDocument(queryRunner, vendor, document);
      }

      await queryRunner.commitTransaction();

      return {
        message: 'Vendor updated',
        mis_vendor_id: vendor.id,
        added_doc: savedDoc
          ? {
              id: savedDoc.id,
              name: savedDoc.documentName,
              path: savedDoc.documentPath,
            }
          : null,
      };
    } catch (err: any) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }

      if (newlyUploadedAbsPath) {
        await this.safeUnlink(newlyUploadedAbsPath);
      }

      if (
        err?.code === '23505' &&
        (err?.detail?.includes('email') || err?.detail?.includes('Email'))
      ) {
        throw new ConflictException('A vendor with this email already exists');
      }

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
    vendor: MisVendor,
    document: Express.Multer.File,
  ): Promise<MisVendorDocs> {
    const absPath = document.path.replace(/\\/g, '/');

    const documentPathForDb = this.toUploadsRelative(absPath);

    const doc = queryRunner.manager.create(MisVendorDocs, {
      vendor,
      documentName: document.originalname,
      documentPath: documentPathForDb,
    });

    return queryRunner.manager.save(MisVendorDocs, doc);
  }

  async deleteVendorDocs(vendorId: number, docId?: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    // unlink AFTER commit
    const absPathsToDelete: string[] = [];

    try {
      const vendor = await queryRunner.manager.findOne(MisVendor, {
        where: { id: vendorId },
      });

      if (!vendor) throw new NotFoundException('Vendor not found');

      let docs: MisVendorDocs[] = [];

      if (docId !== undefined) {
        const one = await queryRunner.manager.findOne(MisVendorDocs, {
          where: {
            id: docId,
            vendor: { id: vendorId },
          },
          relations: ['vendor'],
        });

        if (!one)
          throw new NotFoundException('Document not found for this vendor');
        docs = [one];
      } else {
        docs = await queryRunner.manager.find(MisVendorDocs, {
          where: { vendor: { id: vendorId } },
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

        await queryRunner.manager.remove(MisVendorDocs, d);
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

  private async validatePayload(dto: UpdateVendorDto): Promise<void> {
    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException('No fields provided to update');
    }

    if (dto.email) {
      const existingUser = await this.usersRepo.findOne({
        where: {
          email: dto.email,
        },
      });

      if (existingUser) {
        throw new ConflictException('Email is already in use');
      }
    }
  }

  async getVendorById(vendorId: number): Promise<MisVendor> {
    const vendor = await this.vendorRepo.findOne({
      where: { id: vendorId },
      relations: {
        documents: true,
      },
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor with id ${vendorId} not found`);
    }

    return vendor;
  }
}
