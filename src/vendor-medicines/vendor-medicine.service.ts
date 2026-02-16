import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, ILike, Repository } from 'typeorm';
import { GetVendorMedicineQueryDto } from './dto/get-vendor-medicine-query.dto';
import { CONTRACT_YEAR_REGEX } from './dto/update-vendor-medicines.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { VendorMedicine } from './entities/vendor-medicines.entity';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';

@Injectable()
export class VendorMedicineService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(VendorMedicine)
    private readonly vendorMedicineRepo: Repository<VendorMedicine>,

    @InjectRepository(Medicine)
    private readonly medicineRepo: Repository<Medicine>,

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
