import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { JwtAdminAuthGuard } from './jwt-admin-auth.guard';
import { JwtUserAuthGuard } from './jwt-user-auth.guard';
import { JwtOrAuthGuard } from './jwt-or-auth.guard';
import { Role } from 'src/roles/entities/role.entity';
import { RoutesService } from 'src/routes/routes.service';
import { SocketGateway } from 'src/socket/socket.gateway';

import { PmiRoleGuard } from './guards/pmi-role.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role]),
    forwardRef(() => UsersModule),
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN as any },
    }),
  ],

  providers: [
    AuthService,
    JwtStrategy,
    JwtAdminAuthGuard,
    JwtUserAuthGuard,
    JwtOrAuthGuard,

    PmiRoleGuard,
    RoutesService,
    SocketGateway,
  ],
  controllers: [AuthController],
  exports: [
    JwtModule,
    JwtAdminAuthGuard,
    JwtUserAuthGuard,
    JwtOrAuthGuard,

    PmiRoleGuard,
    RoutesService,
  ],
})
export class AuthModule {}
