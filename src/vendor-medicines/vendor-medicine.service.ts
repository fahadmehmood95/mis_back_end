import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { GetVendorMedicineQueryDto } from './dto/get-vendor-medicine-query.dto';
import { CONTRACT_YEAR_REGEX } from './dto/update-vendor-medicines.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { VendorMedicine } from './entities/vendor-medicines.entity';

@Injectable()
export class VendorMedicineService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(VendorMedicine)
    private readonly vendorMedicineRepo: Repository<VendorMedicine>,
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

    let resolvedId = medicineId;

    if (!resolvedId) {
      const rows = await this.dataSource.query(
        `
        SELECT id, name
        FROM medicines
        WHERE name ILIKE $1
        ORDER BY id ASC
        LIMIT 1
        `,
        [`%${medicineName}%`],
      );

      resolvedId = rows?.[0]?.id;
      if (!resolvedId) throw new NotFoundException('Medicine not found');
    }

    const variants = await this.dataSource.query(
      `
        SELECT
          v.id AS "variantId",
          v.medicine_id AS "medicineId",
          m.name AS "medicineName",
          v.strength AS "strength",
          v.unit AS "type"
        FROM medicine_variants v
        INNER JOIN medicines m ON m.id = v.medicine_id
        WHERE v.medicine_id = $1
        ORDER BY v.id ASC
      `,
      [resolvedId],
    );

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

    const qb = this.vendorMedicineRepo.createQueryBuilder('vm');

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
}
