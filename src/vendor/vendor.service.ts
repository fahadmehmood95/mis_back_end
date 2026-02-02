import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { unlink } from 'fs/promises';
import * as path from 'path';

import { CreateVendorDto } from './dto/create-vendor.dto';
import { User } from '../users/entities/user.entity';
import { MisVendor } from './entities/vendor.entity';
import { MisVendorDocs } from './entities/vendorDocs.entity';
import { MailService } from 'src/common/mail/mail.service';
import { ServiceUtility } from 'src/common/utils/service-utils.common';

@Injectable()
export class VendorService {
  private readonly logger = new Logger(VendorService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly mailService: MailService,
    private readonly serviceUtility: ServiceUtility,
  ) {}

  async createVendor(dto: CreateVendorDto, document: Express.Multer.File) {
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

    try {
      const user = queryRunner.manager.create(User, {
        first_name: dto.firstName,
        last_name: dto.lastName,
        email: dto.email,
        password: hashedPassword,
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
      if (err?.code === '23505' && err?.detail?.includes('email')) {
        throw new ConflictException('A vendor with this email already exists');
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

  private async safeUnlink(p: string) {
    await unlink(p);
  }

  private toUploadsRelative(absPath: string) {
    const marker = '/uploads/';
    const i = absPath.lastIndexOf(marker);
    if (i >= 0) return absPath.slice(i + 1);
    return path.posix.join('uploads', path.posix.basename(absPath));
  }
}
