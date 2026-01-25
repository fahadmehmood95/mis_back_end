import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserSearchDto } from './dto/search-user.dto';
import { errorResponse, successResponse } from 'src/common/utils/response.util';
import { Permission } from 'src/permissions/entities/permission.entity';
import { UserPermission } from '../user-permissions/entities/user-permission.entity';
import { RolePermission } from 'src/role-permisssions/entities/role-permisssion.entity';
import * as bcrypt from 'bcrypt';
import { RoleName } from 'src/common/enums/enums';
import { UpdateUserProfileDto } from './dto/types';
import { ApiResponseMessages } from 'src/common/api-messages.constants';
import { ExceptionUtility } from 'src/common/utils/helper.util';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    private readonly dataSource: DataSource,
  ) {}

  private readonly logger: Logger = new Logger(UsersService.name);
  async create(createUserDto: CreateUserDto): Promise<any> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { password, role_id, district_id, ...rest } = createUserDto;
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = this.usersRepository.create({
        ...rest,
        password: hashedPassword,
        role: { id: role_id },
        district: { id: district_id },
      });
      const savedUser = await queryRunner.manager.save(user);

      const rolePermission = await queryRunner.manager.findOne(RolePermission, {
        where: { role: { id: role_id } },
      });

      if (!rolePermission) {
        throw new Error(
          `No default role permission found for role_id: ${role_id}`,
        );
      }

      const permission = queryRunner.manager.create(Permission, {
        payload: rolePermission.payload,
        created_at: new Date(),
        updated_at: new Date(),
        role: { id: role_id },
      });
      const savedPermission = await queryRunner.manager.save(permission);

      const userPermission = queryRunner.manager.create(UserPermission, {
        user: { id: savedUser.id },
        permission: { id: savedPermission.id },
      });
      await queryRunner.manager.save(userPermission);

      await queryRunner.commitTransaction();

      return successResponse(savedUser, 'User created successfully', 201);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      return errorResponse('Failed to create user', 400, error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(user: any, filters: UserSearchDto): Promise<any> {
    try {
      const currentUserId = user.sub;

      const qb = this.usersRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.facility', 'facility')
        .leftJoinAndSelect('user.personalInfo', 'userPersonalInfo')
        .leftJoinAndSelect('user.userServices', 'userServices')
        .leftJoinAndSelect('userServices.service', 'services')
        .leftJoinAndSelect('user.division', 'division')
        .leftJoinAndSelect('user.district', 'district')
        .leftJoinAndSelect('user.taluka', 'taluka')
        .leftJoinAndSelect('user.uc', 'uc')
        .leftJoin('user.userPermissions', 'userPermission')
        .leftJoinAndSelect('userPermission.permission', 'permission')
        .where('role.name != :roleName', { roleName: RoleName.ADMIN })
        .andWhere('user.id != :currentUserId', { currentUserId });

      if (filters.status) {
        qb.andWhere('user.status = :status', { status: filters.status });
      }

      if (filters.first_name) {
        qb.andWhere('user.first_name ILIKE :first_name', {
          first_name: `%${filters.first_name}%`,
        });
      }

      if (filters.last_name) {
        qb.andWhere('user.last_name ILIKE :last_name', {
          last_name: `%${filters.last_name}%`,
        });
      }

      if (filters.email) {
        qb.andWhere('user.email ILIKE :email', { email: `%${filters.email}%` });
      }

      qb.select([
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.email',
        'user.status',
        'user.district_id',
        'user.division_id',
        'user.taluka_id',
        'user.uc_id',
        'role.id',
        'role.name',
        'facility.id',
        'facility.name',
        // Location names
        'division.id',
        'division.name',
        'district.id',
        'district.name',
        'taluka.id',
        'taluka.name',
        'uc.id',
        'uc.name',
        // Personal info
        'userPersonalInfo.cnic',
        'userPersonalInfo.dob',
        'userPersonalInfo.contact',
        'userPersonalInfo.address',
        'userPersonalInfo.gender',
        'userPersonalInfo.qualifications',
        'userPersonalInfo.specialization',
        'userPersonalInfo.emergency_contact',
        'userPersonalInfo.blood_type',
        'userPersonalInfo.marital_status',
        'userPersonalInfo.nationality',
        'userPersonalInfo.religion',
        'userPermission.id',
        'permission.payload',
        // ✅ UserService junction table (includes created_at)
        'userServices', // This will include ALL columns from UserService
        // ✅ Service details (NO created_at here)
        'services.id',
        'services.name',
      ]);

      const skip = (filters.page - 1) * filters.limit;
      qb.skip(skip).take(filters.limit);

      const [data, count] = await qb.getManyAndCount();

      const message =
        count === 0 ? 'No Data Found' : 'Users fetched successfully';
      return successResponse(
        data,
        message,
        200,
        filters.page,
        filters.limit,
        count,
      );
    } catch (error) {
      console.error('Error fetching users:', error); // ✅ See the actual error
      throw new InternalServerErrorException('Failed to fetch users');
    }
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      relations: [        
        'role',
        'userPermissions.permission',
      ],
    });
  }

  async resetPassword(
    currentUserId: number,
    id: number,
    password: string,
  ): Promise<any> {
    try {
      const adminUser = await this.usersRepository.findOne({
        where: { id: currentUserId },
        relations: ['role'],
      });

      if (!adminUser || adminUser.role.name !== RoleName.ADMIN) {
        throw new UnauthorizedException(
          'Only super admins can reset passwords',
        );
      }

      const user = await this.usersRepository.findOne({ where: { id } });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      user.password = await bcrypt.hash(password, 10);

      const updatedUser = await this.usersRepository.save(user);

      return successResponse(
        updatedUser,
        'User password reset successfully',
        200,
      );
    } catch (error) {
      const message = error.message ?? 'User password reset failed';
      return errorResponse(message, 500, error.message);
    }
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async remove(id: number): Promise<any> {
    const user = await this.usersRepository.findOne({
      where: { id },
    });
    if (!user) {
      return errorResponse('User not found', 404);
    }

    await this.usersRepository.softRemove(user);
    return successResponse(user, 'User deleted successfully', 200);
  }

  public async updateProfile(
    request: Request,
    updateUserProfileDto: UpdateUserProfileDto,
  ): Promise<void> {
    try {
      const userId = ((request as any).user as any)?.sub;

      let user = await this.usersRepository.findOneOrFail({
        where: { id: userId },
      });

      if (updateUserProfileDto.firstName) {
        user.first_name = updateUserProfileDto.firstName;
      }

      if (updateUserProfileDto.lastName) {
        user.last_name = updateUserProfileDto.lastName;
      }

      if (updateUserProfileDto.password) {
        user.password = await bcrypt.hash(updateUserProfileDto.password, 10);
      }

      await this.usersRepository.save(user!);
    } catch (error) {
      this.logger.error(
        ApiResponseMessages.USER_PROFILE_UPDATE_FAILED,
        error.stack,
      );
      throw ExceptionUtility.generateException(
        error,
        ApiResponseMessages.USER_PROFILE_UPDATE_FAILED,
      );
    }
  }
}
