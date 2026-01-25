import { Injectable } from '@nestjs/common';
import { CreateTalukaDto } from './dto/create-taluka.dto';
import { UpdateTalukaDto } from './dto/update-taluka.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Taluka } from './entities/taluka.entity';
import { Repository } from 'typeorm';
import { successResponse } from 'src/common/utils/response.util';

@Injectable()
export class TalukaService {
  constructor(
    @InjectRepository(Taluka)
    private readonly talukaRepository: Repository<Taluka>,
  ) {}
  create(createTalukaDto: CreateTalukaDto) {
    return 'This action adds a new taluka';
  }

  async findAll() {
    const response = await this.talukaRepository.find({
      select: ['id', 'name'],
    });
    return successResponse(response, 'Taluka fetched successfully', 200);
  }

  async findAllByDistrict(district_id: number) {
    const response = await this.talukaRepository
      .createQueryBuilder('taluka')
      .innerJoin('taluka.district', 'district')
      .where('district.id = :district_id', { district_id })
      .select(['taluka.id AS id', 'taluka.name AS name'])
      .getRawMany();

    return successResponse(response, 'Taluka fetched successfully', 200);
  }

  findOne(id: number) {
    return `This action returns a #${id} taluka`;
  }

  update(id: number, updateTalukaDto: UpdateTalukaDto) {
    return `This action updates a #${id} taluka`;
  }

  remove(id: number) {
    return `This action removes a #${id} taluka`;
  }
}
