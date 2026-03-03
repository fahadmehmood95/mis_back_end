import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicineStore } from './entities/medicine-store.entity';
import { GetMedicineStoreFiltersDto } from './dto/get-medicine-store-filters.dto';
import { successResponse } from 'src/common/utils/response.util';
import { User } from 'src/users/entities/user.entity';
import { RoleName } from 'src/common/enums/enums';

@Injectable()
export class MedicineStoreService {
  constructor(
    @InjectRepository(MedicineStore)
    private readonly medicineStoreRepo: Repository<MedicineStore>,
  ) {}

  async findAll(
    filters: GetMedicineStoreFiltersDto,
    districtId?: number | null,
  ) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const qb = this.medicineStoreRepo
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.district', 'district')
      .leftJoinAndSelect('store.medicine', 'medicine')
      .leftJoinAndSelect('store.variant', 'variant')
      .orderBy('store.updatedAt', 'DESC');

    if (districtId) {
      qb.andWhere('store.districtId = :districtId', { districtId });
    }

    if (filters.medicineName) {
      qb.andWhere('medicine.name ILIKE :medicineName', {
        medicineName: `%${filters.medicineName}%`,
      });
    }

    qb.skip(skip).take(limit);

    const [data, count] = await qb.getManyAndCount();

    const message =
      count === 0
        ? 'No Data Found'
        : 'Medicine store records fetched successfully';

    return successResponse(data, message, 200, page, limit, count);
  }
}
