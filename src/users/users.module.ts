import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { AuthModule } from 'src/auth/auth.module';
import { Permission } from 'src/permissions/entities/permission.entity';
import { UserPermission } from '../user-permissions/entities/user-permission.entity';
import { Role } from 'src/roles/entities/role.entity';
import { RolePermission } from 'src/role-permisssions/entities/role-permisssion.entity';
import { SocketGateway } from 'src/socket/socket.gateway';
import { District } from 'src/districts/entities/district.entity';
import { MailModule } from 'src/common/mail/mail.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Permission,
      UserPermission,
      Role,
      RolePermission,
      District,
    ]),
    MailModule,
    forwardRef(() => AuthModule),
    MailModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, SocketGateway],
  exports: [UsersService],
})
export class UsersModule {}
