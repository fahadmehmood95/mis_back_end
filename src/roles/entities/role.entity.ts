import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Permission } from '../../permissions/entities/permission.entity';
import { RoleName } from 'src/common/enums/enums';

@Entity('mis_roles')
export class Role {
  @ApiProperty({ example: 1, description: 'Unique identifier' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    enum: RoleName,
    example: RoleName.VENDOR,
    description: 'Role name',
  })
  @Column({
    type: 'enum',
    enum: RoleName,
    enumName: 'mis_roles_name_enum',
  })
  name: RoleName;

  @OneToMany(() => User, (user) => user.role)
  users: User[];

  @OneToMany(() => Permission, (permission) => permission.role)
  permissions: Permission[];

  @ApiProperty({
    example: 'Vendor role description',
    description: 'Role description',
  })
  @Column({ type: 'text' })
  description: string;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Creation timestamp',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Last update timestamp',
  })
  @UpdateDateColumn()
  updated_at: Date;
}
