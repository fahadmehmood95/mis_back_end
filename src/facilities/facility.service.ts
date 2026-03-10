import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Facility } from './entities/facility.entity';
import { successResponse } from 'src/common/utils/response.util';
import { HelperUtility } from 'src/common/utils/helper.util';

@Injectable()
export class FacilityService {
  private readonly logger = new Logger(FacilityService.name);

  constructor(
    @InjectRepository(Facility)
    private readonly facilityRepo: Repository<Facility>,
  ) {}

  async findAll() {
    try {
      const facilities = await this.facilityRepo.find({
        relations: ['district'],
        order: { name: 'ASC' },
      });

      return facilities;
    } catch (err) {
      this.logger.error('Fetch facilities failed', err.stack);
      throw HelperUtility.generateException(err, 'Failed to fetch facilities');
    }
  }
}
