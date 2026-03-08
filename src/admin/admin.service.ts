import { UpdateAdminDto } from './dto/update-admin.dto';
import {
  Injectable,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, DeepPartial } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from 'src/users/entities/user.entity';
import { CreateAdminDto } from './dto/create-admin.dto';
import { ApiResponseMessages } from 'src/common/api-messages.constants';
import { successResponse } from 'src/common/utils/response.util';
import { SocketGateway } from 'src/socket/socket.gateway';
import { RoleName, UserStatus } from 'src/common/enums/enums';
import { Role } from 'src/roles/entities/role.entity';
import { Facility } from 'src/facilities/entities/facility.entity';
@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly dataSource: DataSource,
    private readonly socketGateway: SocketGateway,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Facility)
    private facilityRepository: Repository<Facility>,
  ) {}

  async create(dto: CreateAdminDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException(ApiResponseMessages.EMAIL_EXISTS);
    }

    const role = await this.roleRepository.findOne({
      where: { name: dto.role },
    });
    if (!role) {
      throw new NotFoundException(`Role '${dto.role}' not found`);
    }

    if (role.name === RoleName.ADMIN) {
      throw new ConflictException('A user with Admin role cannot be created');
    }

    if (role.name === RoleName.DHO && !dto.district_id) {
      throw new ConflictException('District is required for DHO role');
    }

    if (role.name === RoleName.FACILITY_INCHARGE && !dto.facility_id) {
      throw new BadRequestException(
        'Facility is required for Facility Incharge role',
      );
    }

    if (dto.facility_id) {
      const facility = await this.facilityRepository.findOne({
        where: { id: dto.facility_id },
      });
      if (!facility) {
        throw new NotFoundException(
          `Facility with ID ${dto.facility_id} not found`,
        );
      }
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const {
        role: _roleName,
        district_id,
        facility_id: facility_Id,
        password,
        ...userData
      } = dto;

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = this.userRepository.create({
        ...userData,
        password: hashedPassword,
        role,
        district_id,
        facility_id: facility_Id ?? null,
        status: UserStatus.ACTIVE,
      } as DeepPartial<User>);

      const savedUser = await queryRunner.manager.save(User, user);

      await queryRunner.commitTransaction();

      this.socketGateway.emitToRoles(
        [RoleName.ADMIN],
        'user_created',
        successResponse(savedUser, 'User created successfully', 201),
      );

      return successResponse(savedUser, 'User created successfully', 201);
    } catch (e) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      this.logger.error(`User creation failed: ${e.message}`);
      throw new InternalServerErrorException(
        'User creation failed. Please try again.',
      );
    } finally {
      await queryRunner.release();
    }
  }

  findAll() {
    return `This action returns all admin`;
  }

  findOne(id: number) {
    return `This action returns a #${id} admin`;
  }

  update(id: number, updateAdminDto: UpdateAdminDto) {
    return `This action updates a #${id} admin`;
  }

  remove(id: number) {
    return `This action removes a #${id} admin`;
  }
}
