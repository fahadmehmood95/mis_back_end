import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserPermissionDto } from './dto/create-user-permission.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserPermission } from './entities/user-permission.entity';
import { DataSource, Repository } from 'typeorm';
import { Permission } from 'src/permissions/entities/permission.entity';
import { User } from 'src/users/entities/user.entity';
import {
  defaultUserPayload,
  defaultAdminPayload,
  defaultRegistrationClerkPayload,
} from 'src/common/default-payload';
import { SocketGateway } from 'src/socket/socket.gateway';
import { RoleName, UserStatus } from 'src/common/enums/enums';

 
@Injectable()
export class UserPermissionsService {
  constructor(
    @InjectRepository(UserPermission)
    private readonly userPermissionRepository: Repository<UserPermission>,

    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly dataSource: DataSource,

    private readonly socketGateway: SocketGateway,
  ) {}

  async create(dto: CreateUserPermissionDto): Promise<UserPermission> {
    const { userId, status } = dto;
    let { payload } = dto;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await queryRunner.manager.findOne(
        this.userRepository.target,
        {
          where: { id: userId },
          relations: ['role'],
        },
      );
      if (!user) throw new NotFoundException('User not found');

      if (user.role?.name === RoleName.ADMIN) {
        throw new BadRequestException(
          'Permissions cannot be assigned to Admin users',
        );
      }

      const roleId = user.role?.id;
      const roleName = user.role?.name;

      const isAdmin = [RoleName.ADMIN].includes(roleName);

      payload = isAdmin
        ? [...defaultAdminPayload, ...payload]
        : [...defaultUserPayload, ...payload];

      const existing = await queryRunner.manager.findOne(
        this.userPermissionRepository.target,
        {
          where: {
            user: { id: userId },
          },
          relations: ['user', 'permission'],
        },
      );

      let userPermission: UserPermission;
      if (existing) {
        existing.permission.payload = payload;
        await queryRunner.manager.save(
          this.permissionRepository.target,
          existing.permission,
        );
        userPermission = existing;
      } else {
        let permission = this.permissionRepository.create({
          role: { id: roleId },
          payload,
        });
        permission = await queryRunner.manager.save(
          this.permissionRepository.target,
          permission,
        );

        userPermission = this.userPermissionRepository.create({
          user: { id: userId },
          permission: { id: permission.id },
        });
      }

      if (
        !Object.values(UserStatus).includes(status as unknown as UserStatus)
      ) {
        throw new BadRequestException(`Invalid status: ${status}`);
      }

      user.status = status as unknown as UserStatus;
      await queryRunner.manager.save(this.userRepository.target, user);

      const savedUserPermission = await queryRunner.manager.save(
        this.userPermissionRepository.target,
        userPermission,
      );
      await queryRunner.commitTransaction();
      const updatedUser = await this.userRepository.findOne({
        where: { id: userId },
        relations: [
          'userPermissions',
          'userPermissions.permission',
          'role',
          'facility',
          'services',
        ],
      });
      this.socketGateway.emitToUser(userId, 'user_updated', {
        user: updatedUser,
      });
      return savedUserPermission;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      console.error('Transaction failed:', err);
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<UserPermission[]> {
    return await this.userPermissionRepository.find();
  }

  findOne(id: number) {
    return `This action returns a #${id} userPermission`;
  }

  remove(id: number) {
    return `This action removes a #${id} userPermission`;
  }
}
