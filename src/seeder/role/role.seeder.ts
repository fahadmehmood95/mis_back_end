import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RoleName } from 'src/common/enums/enums';
import { Role } from 'src/roles/entities/role.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoleSeeder {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async seed() {
    console.log('🚀 Seeding roles...');

    const roles: {
      name: RoleName;
      description: string;
    }[] = [
      {
        name: RoleName.ADMIN,
        description: 'Has full access to the system after super admin',
      },
      {
        name: RoleName.DHO,
        description: 'Disctrict Health Officer',
      },
      {
        name: RoleName.STORE_KEEPER,
        description: 'Disctrict Store Keeper for medicines',
      },
      {
        name: RoleName.PMI,
        description: 'PM&I User',
      },
      {
        name: RoleName.VENDOR,
        description: 'Vendor',
      },
      {
        name: RoleName.FACILITY_INCHARGE,
        description: 'Facility Incharge',
      },
    ];

    for (const roleData of roles) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: roleData.name },
      });

      if (!existingRole) {
        const newRole = this.roleRepository.create(roleData);
        await this.roleRepository.save(newRole);
        console.log(`✅ Created role: ${roleData.name}`);
      } else {
        console.log(`⚠️ Role "${roleData.name}" already exists, skipping.`);
      }
    }

    console.log('🎉 Role seeding completed!');
  }
}
