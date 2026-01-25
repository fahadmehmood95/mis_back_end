import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  defaultAdminPayload,
  defaultUserPayload,
} from 'src/common/default-payload';
import { RoleName } from 'src/common/enums/enums';
import { Permission } from 'src/permissions/entities/permission.entity';
import { Role } from 'src/roles/entities/role.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PermissionSeeder {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async seed() {
    console.log('🚀 Seeding permissions...');

    const permissionsData: { roleName: string; payload: any[] | null }[] = [
      { roleName: RoleName.ADMIN, payload: defaultAdminPayload },
    ];

    for (const permissionData of permissionsData) {
      const role = await this.roleRepository.findOne({
        where: { name: permissionData.roleName as RoleName },
      });

      if (!role) {
        console.log(
          `⚠️ Role "${permissionData.roleName}" does not exist, skipping.`,
        );
        continue;
      }

      const existingPermission = await this.permissionRepository
        .createQueryBuilder('permission')
        .leftJoinAndSelect('permission.role', 'role')
        .where('role.id = :roleId', { roleId: role.id })
        .andWhere('permission.payload @> :payload::jsonb', {
          payload: JSON.stringify(permissionData.payload),
        })
        .getOne();

      if (!existingPermission) {
        const newPermission = this.permissionRepository.create({
          role,
          payload: permissionData.payload ?? [],
        });
        await this.permissionRepository.save(newPermission);
        console.log(`✅ Created permission for role "${role.name}"`);
      } else {
        console.log(
          `⚠️ Permission for role "${role.name}" already exists, skipping.`,
        );
      }
    }

    console.log('🎉 Permission seeding completed!');
  }
}
