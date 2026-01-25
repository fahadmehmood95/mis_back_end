import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from 'src/users/entities/user.entity';
import { Role } from 'src/roles/entities/role.entity';
import { RoleName, UserStatus } from 'src/common/enums/enums';
import { District } from 'src/districts/entities/district.entity';

@Injectable()
export class UserSeeder {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(District)
    private readonly districtRepository: Repository<District>,
  ) {}

  async seed() {
    console.log('🚀 Seeding users...');

    const district = await this.districtRepository.findOne({
      where: {},
      order: { id: 'ASC' },
    });

    if (!district) {
      console.log('⚠️ No district found, skipping facility assignment.');
    }
    const defaultPassword = 'Admin@123';
    const usersData: {
      first_name: string;
      last_name: string;
      email: string;
      password: string;
      roleName: RoleName;
    }[] = [
      {
        first_name: 'Admin',
        last_name: 'User',
        email: 'admin@mis.com',
        password: defaultPassword,
        roleName: RoleName.ADMIN,
      }
    ];

    for (const userData of usersData) {
      const existingUser = await this.userRepository.findOne({
        where: { email: userData.email },
      });

      if (!existingUser) {
        const role = await this.roleRepository.findOne({
          where: { name: userData.roleName },
        });

        if (!role) {
          console.log(`⚠️ Role "${userData.roleName}" not found, skipping.`);
          continue;
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10);

        const newUser = this.userRepository.create({
          first_name: userData.first_name,
          last_name: userData.last_name,
          email: userData.email,
          password: hashedPassword,
          role,
          district_id: null,
          status: UserStatus.ACTIVE,
        });

        await this.userRepository.save(newUser);
        console.log(
          `✅ Created user: ${userData.email} with role "${role.name}"`,
        );
      } else {
        console.log(
          `⚠️ User with email "${userData.email}" already exists, skipping.`,
        );
      }
    }

    console.log('🎉 User seeding completed!');
  }
}
