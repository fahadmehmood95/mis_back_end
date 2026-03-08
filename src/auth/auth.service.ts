import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User } from 'src/users/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, DeepPartial, Repository } from 'typeorm';
import { successResponse } from 'src/common/utils/response.util';
import { Role } from 'src/roles/entities/role.entity';
import { RoutesService } from 'src/routes/routes.service';
import { SocketGateway } from '../socket/socket.gateway';
import { JwtService } from '@nestjs/jwt';
import { ApiResponseMessages } from 'src/common/api-messages.constants';
import { ACCESS_TOKEN, ADMIN_ACCESS_TOKEN } from 'src/common/app.constants';
import { RoleName, UserStatus } from 'src/common/enums/enums';

@Injectable()
export class AuthService {
  private readonly logger: Logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>,
    private readonly routesService: RoutesService,
    private readonly socketGateway: SocketGateway,
  ) {}

  async login(dto: LoginDto, isSuperAdmin = false) {
    this.logger.log(
      `Login attempt: email=${dto.email} adminFlow=${isSuperAdmin}`,
    );

    const user = await this.usersService.findByEmail(dto.email);

    const userRole = [
      RoleName.VENDOR,
      RoleName.DHO,
      RoleName.STORE_KEEPER,
      RoleName.PMI,
      RoleName.FACILITY_INCHARGE,
    ];

    const isValid = user && (await bcrypt.compare(dto.password, user.password));
    if (!isValid) {
      this.logger.warn(
        `Login failed: invalid credentials for email=${dto.email}`,
      );
      throw new UnauthorizedException('Invalid credentials');
    }

    if (isSuperAdmin && ![RoleName.ADMIN].includes(user.role.name)) {
      this.logger.warn(`Login failed: user id=${user.id} is not an admin`);
      throw new UnauthorizedException('Not a super admin or admin');
    }

    if (!isSuperAdmin && !userRole.includes(user.role.name)) {
      this.logger.warn(
        `Login failed: user id=${user.id} has invalid role=${user.role.name}`,
      );
      throw new UnauthorizedException('Invalid user');
    }

    if (isSuperAdmin && user.role.name === RoleName.ADMIN) {
      user.userPermissions.permission.payload = this.routesService.getRoutes();
    }

    const payload = {
      sub: user.id,
      role: user.role.name,
      districtId: user.district_id ?? null,
    };

    const token = await this.jwtService.signAsync(payload, {
      expiresIn: process.env.JWT_EXPIRES_IN as any,
      secret: process.env.JWT_SECRET,
    });

    user.access_token = token;
    await this.userRepository.save(user);

    this.logger.log(
      `Login successful: userId=${user.id} role=${user.role.name}`,
    );
    this.hideUserData(user);

    return { access_token: token, user };
  }

  private hideUserData(user: User) {
    user.password = '';
  }

  async register(dto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException(ApiResponseMessages.EMAIL_EXISTS);
    }

    const role = await this.rolesRepository.findOne({
      where: { name: dto.role },
    });
    if (!role) {
      throw new NotFoundException(`Role '${dto.role}' not found`);
    }

    if (role.name === RoleName.ADMIN) {
      throw new ConflictException('A user with Admin role cannnot be created');
    }

    if (role.name === RoleName.DHO && !dto.district_id) {
      throw new ConflictException('District is required for DHO role');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { role: _roleName, district_id, password, ...userData } = dto;

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = this.userRepository.create({
        ...userData,
        password: hashedPassword,
        role,
        district_id,
        status: UserStatus.ACTIVE,
      } as DeepPartial<User>);

      const savedUser = await queryRunner.manager.save(User, user);

      await queryRunner.commitTransaction();
      this.socketGateway.emitToRoles(
        [RoleName.ADMIN],
        'user_created',
        successResponse(savedUser, 'User registered successfully', 201),
      );
      return successResponse(savedUser, 'User registered successfully', 201);
    } catch (e) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      this.logger.error(`Registration failed: ${e.message}`);
      throw new InternalServerErrorException(
        'Registration failed. Please try again.',
      );
    } finally {
      await queryRunner.release();
    }
  }

  async logout(userId: string, res: Response) {
    const user = await this.userRepository.findOne({
      where: { id: Number(userId) },
      relations: ['role'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    await this.clearUserToken(user.id);

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
    };

    if ([RoleName.ADMIN].includes(user.role.name)) {
      res.clearCookie(ADMIN_ACCESS_TOKEN, cookieOptions);
    } else {
      res.clearCookie(ACCESS_TOKEN, cookieOptions);
    }
    return { message: 'Logged out successful' };
  }

  async clearUserToken(userId: number) {
    await this.userRepository.update(userId, { access_token: null });
  }

  async refresh(accessToken: string) {
    if (!accessToken) {
      throw new UnauthorizedException('Refresh token not found');
    }
    try {
      const payload = await this.jwtService.verifyAsync(accessToken, {
        secret: process.env.JWT_SECRET,
        ignoreExpiration: true,
      });
      const user = await this.usersService.findOne(payload.sub);

      if (!user || user.access_token !== accessToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newAccessToken = await this.jwtService.signAsync(
        { sub: user.id, role: user.role },
        {
          expiresIn: process.env.JWT_EXPIRES_IN as any,
          secret: process.env.JWT_SECRET,
        },
      );

      user.access_token = newAccessToken;
      await this.userRepository.save(user);
      return { access_token: newAccessToken };
    } catch (err) {
      this.logger.error(`Refresh token error: ${err.message}`);
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
