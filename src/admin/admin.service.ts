import { UpdateAdminDto } from './dto/update-admin.dto';
import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, DeepPartial } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from 'src/users/entities/user.entity';
import { CreateAdminDto } from './dto/create-admin.dto';
import { ApiResponseMessages } from 'src/common/api-messages.constants';
import { successResponse } from 'src/common/utils/response.util';
import { SocketGateway } from 'src/socket/socket.gateway';
import { RoleName } from 'src/common/enums/enums';
import { Role } from 'src/roles/entities/role.entity';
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
  ) {}

  async create(createAdminDto: CreateAdminDto) {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: createAdminDto.email },
    });

    if (existingUser) {
      throw new ConflictException(ApiResponseMessages.EMAIL_EXISTS);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const {
        role_id,
        facility_id,
        district_id,
        division_id,
        uc_id,
        taluka_id,
        password,
        cnic,
        dob,
        gender,
        contact,
        address,
        qualifications,
        specialization,
        emergency_contact,
        nationality,
        religion,
        ...userData
      } = createAdminDto;

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user with all fields
      const user = this.userRepository.create({
        ...userData,
        password: hashedPassword,
        role: role_id ? { id: Number(role_id) } : null,
        facility: facility_id ? { id: Number(facility_id) } : null,
        district_id,
        division_id,
        uc_id,
        taluka_id,
      } as DeepPartial<User>);

      const savedUser = await queryRunner.manager.save(User, user);

      // Create personal info if any personal data provided
      const personalInfoData = {
        cnic,
        dob,
        gender,
        contact,
        address,
        qualifications,
        specialization,
        emergency_contact,
        nationality,
        religion,
      };

      await queryRunner.commitTransaction();

      // Emit socket event to admin roles
      this.socketGateway.emitToRoles(
        [RoleName.ADMIN, RoleName.ADMIN],
        'user_created',
        successResponse(savedUser, 'User created successfully by admin', 201),
      );

      return successResponse(savedUser, 'User created successfully', 201);
    } catch (e) {
      await queryRunner.rollbackTransaction();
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
