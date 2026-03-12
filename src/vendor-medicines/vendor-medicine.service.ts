import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ILike, In, Repository } from 'typeorm';
import { GetVendorMedicineQueryDto } from './dto/get-vendor-medicine-query.dto';
import { CONTRACT_YEAR_REGEX } from './dto/update-vendor-medicines.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { VendorMedicine } from './entities/vendor-medicines.entity';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';
import { VendorDetails } from 'src/vendor/entities/vendor-details.entity';

@Injectable()
export class VendorMedicineService {
  constructor(
    @InjectRepository(VendorMedicine)
    private readonly vendorMedicineRepo: Repository<VendorMedicine>,

    @InjectRepository(Medicine)
    private readonly medicineRepo: Repository<Medicine>,

    @InjectRepository(VendorDetails)
    private readonly vendorDetailsRepo: Repository<VendorDetails>,

    @InjectRepository(MedicineVariant)
    private readonly variantRepo: Repository<MedicineVariant>,
  ) {}

  async getMedicineVariants(params: {
    medicineId?: number;
    medicineName?: string;
  }) {
    const medicineId = params.medicineId;
    const medicineName = params.medicineName?.trim();

    if (!medicineId && !medicineName) {
      throw new BadRequestException('Provide medicineId or medicineName');
    }

    const medicine = medicineId
      ? await this.medicineRepo.findOne({
          where: { id: medicineId },
          select: { id: true, name: true },
        })
      : await this.medicineRepo.findOne({
          where: { name: ILike(`%${medicineName}%`) },
          order: { id: 'ASC' },
          select: { id: true, name: true },
        });

    if (!medicine) throw new NotFoundException('Medicine not found');

    const variants = await this.variantRepo.find({
      where: { medicine: { id: medicine.id } },
      order: { id: 'ASC' },
    });

    return variants;
  }

  async getVendorMedicines(query: GetVendorMedicineQueryDto) {
    const { vendorId, medicineId, variantId, year } = query;
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    if (year && !CONTRACT_YEAR_REGEX.test(year)) {
      throw new BadRequestException(
        'year must be in format YYYY-YYYY e.g. 2025-2026',
      );
    }

    const qb = this.vendorMedicineRepo
      .createQueryBuilder('vm')
      .leftJoinAndMapOne(
        'vm.medicine',
        Medicine,
        'med',
        'med.id = vm.medicineId',
      )
      .leftJoinAndMapOne(
        'vm.variant',
        MedicineVariant,
        'var',
        'var.id = vm.variantId',
      );

    if (vendorId) qb.andWhere('vm.userId = :vendorId', { vendorId });
    if (medicineId) qb.andWhere('vm.medicineId = :medicineId', { medicineId });
    if (variantId) qb.andWhere('vm.variantId = :variantId', { variantId });
    if (year) qb.andWhere('vm.contractYear = :year', { year });

    qb.orderBy('vm.createdAt', 'DESC');

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private getContractYearForDate(date: Date): string {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;

    const startYear = month >= 7 ? year : year - 1;
    const endYear = startYear + 1;
    return `${startYear}-${endYear}`;
  }

  async getContracts(params: {
    contractYear?: string;
    firstName?: string;
    lastName?: string;
    companyName?: string;
    email?: string;
    page?: number;
    limit?: number;
  }) {
    const { contractYear, firstName, lastName, companyName, email } = params;
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;

    const buildQb = () => {
      const qb = this.vendorMedicineRepo
        .createQueryBuilder('vm')
        .leftJoin('mis_vendor_details', 'vd', 'vd.mis_user_id = vm.mis_user_id')
        .leftJoin('mis_users', 'u', 'u.id = vm.mis_user_id');

      if (contractYear)
        qb.andWhere('vm.contract_year = :contractYear', { contractYear });
      if (firstName)
        qb.andWhere('u.first_name ILIKE :firstName', {
          firstName: `%${firstName}%`,
        });
      if (lastName)
        qb.andWhere('u.last_name ILIKE :lastName', {
          lastName: `%${lastName}%`,
        });
      if (companyName)
        qb.andWhere('vd.company_name ILIKE :companyName', {
          companyName: `%${companyName}%`,
        });
      if (email) qb.andWhere('u.email ILIKE :email', { email: `%${email}%` });

      return qb;
    };

    const countRaw = await buildQb()
      .select(
        'COUNT(DISTINCT (vm.mis_user_id::text || vm.contract_year))',
        'count',
      )
      .getRawOne<{ count: string }>();
    const total = parseInt(countRaw?.count ?? '0', 10);

    const data = await buildQb()
      .select([
        'vm.mis_user_id AS "vendorId"',
        'vm.contract_year AS "contractYear"',
        'COUNT(vm.id) AS "medicineCount"',
        'MAX(u.first_name) AS "firstName"',
        'MAX(u.last_name) AS "lastName"',
        'MAX(vd.company_name) AS "companyName"',
        'MAX(vd.cnic) AS "cnic"',
        'MAX(vd.license_registration_no) AS "licenseRegistrationNo"',
        'MAX(vd.tax_ntn_no) AS "taxNtnNo"',
        'MAX(vd.phone_number) AS "phoneNumber"',
        'MAX(u.email) AS "email"',
        'MAX(vd.address) AS "address"',
      ])
      .groupBy('vm.mis_user_id, vm.contract_year')
      .orderBy('vm.mis_user_id', 'ASC')
      .addOrderBy('vm.contract_year', 'ASC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getRawMany();

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getVendorsByMedicineVariant(params: {
    medicineId: number;
    variantId: number;
    page?: number;
    limit?: number;
  }) {
    const { medicineId, variantId } = params;
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;

    const today = new Date();
    const contractYear = this.getContractYearForDate(today);

    const rows = await this.vendorMedicineRepo
      .createQueryBuilder('vm')
      .select('DISTINCT vm.userId', 'userId')
      .where('vm.medicineId = :medicineId', { medicineId })
      .andWhere('vm.variantId = :variantId', { variantId })
      .andWhere('vm.contractYear = :contractYear', { contractYear })
      .andWhere(
        'vm.contractStartDate <= :today AND vm.contractEndDate >= :today',
        {
          today: today.toISOString().slice(0, 10),
        },
      )
      .getRawMany<{ userId: number }>();

    const userIds = rows.map((r) => Number(r.userId)).filter(Boolean);

    if (userIds.length === 0) {
      throw new NotFoundException(
        'No vendors found for this medicine/variant in current contract year',
      );
    }

    const [data, total] = await this.vendorDetailsRepo.findAndCount({
      where: { userId: In(userIds) },
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        contractYear,
      },
    };
  }
}
