import { Injectable } from '@nestjs/common';
import { RoleSeeder } from './role/role.seeder';
import { PermissionSeeder } from './permission/permission.seeder';
import { UserSeeder } from './user/user.seeder';
import { UserPermissionSeeder } from './userPermission/userPermission.seeder';
import { RolePermissionSeeder } from './rolePermission/rolePermission.seeder';
import { DataSource } from 'typeorm';

@Injectable()
export class SeederService {
  constructor(
    private readonly roleSeeder: RoleSeeder,
    private readonly permissionSeeder: PermissionSeeder,
    private readonly userSeeder: UserSeeder,
    private readonly userPermissionSeeder: UserPermissionSeeder,
    private readonly dataSource: DataSource,
    private readonly rolePermissionSeeder: RolePermissionSeeder,
  ) {}

  async seed() {
    console.log('🚀 Starting database seeding...');

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.roleSeeder.seed();
      await this.rolePermissionSeeder.seed();
      await this.permissionSeeder.seed();
      await this.userSeeder.seed();

      await this.userPermissionSeeder.seed();

      await queryRunner.commitTransaction();
      console.log('🎉 All seeders executed successfully!');
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('❌ Seeding failed. Rolling back changes...', error);
    } finally {
      await queryRunner.release();
    }
  }
}
