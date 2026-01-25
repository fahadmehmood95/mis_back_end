import { Module } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { Division } from '../division/entities/division.entity';
import { District } from '../districts/entities/district.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from 'src/roles/entities/role.entity';
import { RoleSeeder } from './role/role.seeder';
import { PermissionSeeder } from './permission/permission.seeder';
import { Permission } from 'src/permissions/entities/permission.entity';
import { User } from 'src/users/entities/user.entity';
import { UserSeeder } from './user/user.seeder';
import { UserPermission } from '../user-permissions/entities/user-permission.entity';
import { UserPermissionSeeder } from './userPermission/userPermission.seeder';
import * as dotenv from 'dotenv';
import { createDataSource } from 'src/data-source';
import { Taluka } from 'src/taluka/entities/taluka.entity';
import { UC } from 'src/uc/entities/uc.entity';

import { RolePermission } from 'src/role-permisssions/entities/role-permisssion.entity';
import { RolePermissionSeeder } from './rolePermission/rolePermission.seeder';

dotenv.config();

const dataSource = createDataSource(true);

@Module({
  imports: [
    TypeOrmModule.forRoot(dataSource.options),
    TypeOrmModule.forFeature([
      Division,
      District,

      Role,
      Permission,
      User,

      UserPermission,
      RolePermission,
      Taluka,
      UC,
      Role,
    ]),
  ],
  providers: [
    RoleSeeder,
    PermissionSeeder,
    UserSeeder,

    RolePermissionSeeder,
    UserPermissionSeeder,
    SeederService,
  ],
})
export class SeederModule {}
