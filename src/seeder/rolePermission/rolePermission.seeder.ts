import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  defaultAdminPayload,
  defaultRegistrationClerkPayload,
  defaultSbaMOFPayload,
  defaultUserPayload,
} from 'src/common/default-payload';
import { RolePermission } from 'src/role-permisssions/entities/role-permisssion.entity';
import { Role } from 'src/roles/entities/role.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RolePermissionSeeder {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async seed() {
    const rolePayloadMap: Record<string, any[]> = {
      user: defaultUserPayload,
      registration_clerk: defaultRegistrationClerkPayload,
      admin: defaultAdminPayload,
      super_admin: defaultAdminPayload,
      sba: defaultSbaMOFPayload,
      medical_officer_female: defaultSbaMOFPayload,
    };

    const roles = await this.roleRepository.find();
    console.log('🚀 Seeding role permissions...');
    for (const role of roles) {
      const exists = await this.rolePermissionRepository.findOne({
        where: { role: { id: role.id } },
      });

      if (!exists) {
        const payload = rolePayloadMap[role.name.toLowerCase()] || [
          defaultUserPayload,
        ];
        const rp = this.rolePermissionRepository.create({
          role: { id: role.id },
          payload: payload,
        });
        await this.rolePermissionRepository.save(rp);
        console.log(`✅ Role permissions seeded for role: ${role.name}`);
      }
    }

    console.log('🎉 Role permissions seeding completed!');
  }
}
