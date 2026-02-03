import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { successResponse } from 'src/common/utils/response.util';
import { ApiResponseMessages } from 'src/common/api-messages.constants';
import { ExceptionUtility } from 'src/common/utils/helper.util';
import { MedicineVariant } from './entities/medicine-variant.entity';
import { GetMedicinesFiltersDto } from './dto/get-medicines-filters.dto';
import { GetMedicinesResponseDto } from './dto/medicine-response.dto';

@Injectable()
export class MedicineService {
  constructor(
    @InjectRepository(MedicineVariant)
    private readonly medicineVariantRepository: Repository<MedicineVariant>,
  ) {}

  async getMedicines(
    filters: GetMedicinesFiltersDto,
  ): Promise<GetMedicinesResponseDto> {
    try {
      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      const queryBuilder = this.medicineVariantRepository
        .createQueryBuilder('variant')
        .leftJoinAndSelect('variant.medicine', 'medicine');

      if (filters.name) {
        queryBuilder.andWhere('medicine.name ILIKE :name', {
          name: `%${filters.name}%`,
        });
      }

      if (filters.category) {
        queryBuilder.andWhere('medicine.category = :category', {
          category: filters.category,
        });
      }

      if (filters.except_category) {
        queryBuilder.andWhere('medicine.category != :exceptCategory', {
          exceptCategory: filters.except_category,
        });
      }

      if (filters.contraceptive !== undefined) {
        queryBuilder.andWhere('medicine.contraceptive = :contraceptive', {
          contraceptive: filters.contraceptive,
        });
      }

      queryBuilder
        .orderBy('medicine.name', 'ASC')
        .addOrderBy('variant.id', 'ASC')
        .skip(skip)
        .take(limit);

      const [data, count] = await queryBuilder.getManyAndCount();

      const message =
        count === 0 ? 'No Data Found' : 'Medicines fetched successfully';

      return successResponse(data, message, 200, page, limit, count);
    } catch (error) {
      console.error(ApiResponseMessages.FAC_FET_FAILED, error);
      throw ExceptionUtility.generateException(
        error,
        ApiResponseMessages.FAC_FET_FAILED,
      );
    }
  }
}
