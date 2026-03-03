import {
  BadRequestException,
  ConflictException,
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Not, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserSearchDto } from './dto/search-user.dto';
import { errorResponse, successResponse } from 'src/common/utils/response.util';
import { Permission } from 'src/permissions/entities/permission.entity';
import { UserPermission } from '../user-permissions/entities/user-permission.entity';
import { RolePermission } from 'src/role-permisssions/entities/role-permisssion.entity';
import * as bcrypt from 'bcrypt';
import { RoleName, UserStatus } from 'src/common/enums/enums';
import { UpdateUserProfileDto } from './dto/types';
import { UserListResponseDto } from './dto/user-response.dto';
import { ApiResponseMessages } from 'src/common/api-messages.constants';
import { HelperUtility } from 'src/common/utils/helper.util';
import { EditUserDto } from './dto/edit-user.dto';
import { Role } from 'src/roles/entities/role.entity';
import { District } from 'src/districts/entities/district.entity';
import { MailService } from 'src/common/mail/mail.service';
import * as crypto from 'crypto';
import { MailService } from 'src/common/mail/mail.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly mailService: MailService,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,

    @InjectRepository(District)
    private readonly districtsRepository: Repository<District>,

    private readonly dataSource: DataSource,
    private readonly mailerService: MailService,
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
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      return errorResponse('Failed to create user', 400, error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    user: any,
    filters: UserSearchDto,
  ): Promise<UserListResponseDto> {
    try {
      const currentUserId = user.sub;

      const qb = this.usersRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.district', 'district')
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
        'role.id',
        'role.name',
        'district.id',
        'district.name',
        'userPermission.id',
        'permission.payload',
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
      console.error('Error fetching users:', error);
      throw new InternalServerErrorException('Failed to fetch users');
    }
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['role', 'userPermissions.permission'],
    });
  }

  async requestPasswordReset(userId: number, email: string): Promise<void> {
    const { resetToken, resetExpiry, userEmail } =
      await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(User);

        const user = await repo.findOne({
          where: { id: userId },
          select: ['id', 'email', 'resetPasswordToken', 'resetTokenExpiry'],
        });

        if (!user) throw new NotFoundException('User not found');

        if (user.email.toLowerCase() !== email.toLowerCase()) {
          throw new BadRequestException('Email does not match user');
        }

        const resetToken = this.generateResetToken24();
        const resetExpiry = this.addMinutes(new Date(), 5);

        await repo.update(
          { id: user.id },
          {
            resetPasswordToken: resetToken,
            resetTokenExpiry: resetExpiry,
          },
        );

        return { resetToken, resetExpiry, userEmail: user.email };
      });

    const link = this.buildResetLink(resetToken);
    console.log(link);

    await this.mailerService.sendPasswordResetEmail(userEmail, link);
  }

  async resetPasswordWithToken(
    token: string,
    newPassword: string,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(User);
      const user = await repo.findOne({
        where: { resetPasswordToken: token },
        select: ['id', 'password', 'resetPasswordToken', 'resetTokenExpiry'],
      });

      const validatedUser = this.validateResetPayload(user, token);

      const hashed = await this.hashPassword(newPassword);

      await repo.update(
        { id: validatedUser.id },
        {
          password: hashed,
          resetPasswordToken: null,
          resetTokenExpiry: null,
        },
      );
    });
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
    user.status = UserStatus.INACTIVE;

    await this.usersRepository.save(user);

    return successResponse(user, 'User deactivated successfully', 200);
  }

  public async updateProfile(
    request: Request,
    updateUserProfileDto: UpdateUserProfileDto,
  ): Promise<void> {
    try {
      const userId = ((request as any).user as any)?.userId;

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
      throw HelperUtility.generateException(
        error,
        ApiResponseMessages.USER_PROFILE_UPDATE_FAILED,
      );
    }
  }

  async updateUser(id: number, dto: EditUserDto): Promise<User> {
    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException('No fields provided');
    }

    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { role: true, district: true },
    });

    if (!user) throw new NotFoundException(`User with id ${id} not found`);

    if (dto.email) {
      const existing = await this.usersRepository.findOne({
        where: { email: dto.email, id: Not(id) },
        select: ['id', 'email'],
      });
      if (existing) throw new ConflictException('Email is already in use');
      user.email = dto.email;
    }

    if (dto.first_name !== undefined) user.first_name = dto.first_name;
    if (dto.last_name !== undefined) user.last_name = dto.last_name;

    if (dto.role_id !== undefined) {
      if (dto.role_id === null) {
        throw new BadRequestException(
          'Role cannot be null. To remove role, assign a new valid role.',
        );
      } else {
        const role = await this.rolesRepository.findOne({
          where: { id: dto.role_id },
        });
        if (!role) throw new NotFoundException(`Role ${dto.role_id} not found`);
        user.role = role;
      }
    }

    if (dto.district_id !== undefined) {
      if (dto.district_id === null) {
        // throw new BadRequestException('District cannot be null. To remove district, assign a new valid district.');
        // do nothing
      } else {
        const district = await this.districtsRepository.findOne({
          where: { id: dto.district_id },
        });
        if (!district) {
          throw new NotFoundException(`District ${dto.district_id} not found`);
        }
        user.district = district;
        user.district_id = district.id;
      }
    }

    const saved = await this.usersRepository.save(user);

    return saved;
  }

  private generateResetToken24(): string {
    return crypto.randomBytes(18).toString('base64url').slice(0, 24);
  }

  private addMinutes(date: Date, minutes: number): Date {
    return new Date(date.getTime() + minutes * 60_000);
  }

  private buildResetLink(token: string): string {
    const origin = process.env.CORS_ORIGIN;
    const path = process.env.RESET_PASS_PATH;

    if (!origin || !path) {
      throw new Error('CORS_ORIGIN or RESET_PASS_PATH is not set');
    }
    return `${origin}${path}?token=${encodeURIComponent(token)}`;
  }

  private async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
  }

  private safeTokenEquals(a: string, b: string): boolean {
    const aBuf = Buffer.from(a);
    const bBuf = Buffer.from(b);
    if (aBuf.length !== bBuf.length) return false;
    return crypto.timingSafeEqual(aBuf, bBuf);
  }

  private validateResetPayload(user: User | null, token: string): User {
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const savedToken = user.resetPasswordToken;
    const expiry = user.resetTokenExpiry;

    if (!savedToken || !expiry) {
      throw new BadRequestException('Invalid reset password token');
    }

    if (!this.safeTokenEquals(savedToken, token)) {
      throw new BadRequestException('Invalid reset password token');
    }

    if (new Date() > expiry) {
      throw new BadRequestException('Invalid reset password token');
    }

    return user;
  }
}
