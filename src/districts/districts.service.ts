import { Injectable } from '@nestjs/common';
import { CreateDistrictDto } from './dto/create-district.dto';
import { UpdateDistrictDto } from './dto/update-district.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { District } from './entities/district.entity';
import { Repository } from 'typeorm';
import { successResponse } from 'src/common/utils/response.util';

@Injectable()
export class DistrictsService {
  constructor(
    @InjectRepository(District)
    private readonly districtRepository: Repository<District>,
  ) {}

  create(createDistrictDto: CreateDistrictDto) {
    return 'This action adds a new district';
  }

  async findAll() {
    const response = await this.districtRepository.find({
      select: ['id', 'name'],
      relations: ['division'],
    });
    return successResponse(response, 'District fetched successfully', 200);
  }

  async findAllByDivision(division_id: number) {
    const response = await this.districtRepository
      .createQueryBuilder('district')
      .innerJoin('district.division', 'division')
      .where('division.id = :division_id', { division_id })
      .select(['district.id', 'district.name'])
      .getMany();
    return successResponse(response, 'District fetched successfully', 200);
  }

  findOne(id: number) {
    return `This action returns a #${id} district`;
  }

  update(id: number, updateDistrictDto: UpdateDistrictDto) {
    return `This action updates a #${id} district`;
  }

  remove(id: number) {
    return `This action removes a #${id} district`;
  }
}
