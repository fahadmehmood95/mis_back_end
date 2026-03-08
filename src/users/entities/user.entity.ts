import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
  OneToMany,
  DeleteDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '../../roles/entities/role.entity';
import { UserPermission } from '../../user-permissions/entities/user-permission.entity';
import { District } from 'src/districts/entities/district.entity';
import { VendorDocs } from 'src/vendor/entities/vendor-docs.entity';
import { VendorDetails } from 'src/vendor/entities/vendor-details.entity';
import { VendorMedicine } from 'src/vendor-medicines/entities/vendor-medicines.entity';
import { UserStatus } from 'src/common/enums/enums';
import { Facility } from 'src/facilities/entities/facility.entity';

@Entity('mis_users')
export class User {
  @ApiProperty({ example: 1, description: 'Unique identifier' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'John', description: 'First name of the user' })
  @Column({ length: 255 })
  first_name: string;

  @ApiProperty({ example: 'Doe', description: 'Last name of the user' })
  @Column({ length: 255 })
  last_name: string;

  @ApiProperty({ example: 'john@example.com', description: 'Email address' })
  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 255 })
  password: string;

  @ApiPropertyOptional({ type: () => Role, description: 'User role' })
  @ManyToOne(() => Role, (role) => role.users, { nullable: true })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ApiPropertyOptional({
    type: () => UserPermission,
    description: 'User permissions',
  })
  @OneToOne(() => UserPermission, (userPermission) => userPermission.user, {
    cascade: true,
  })
  userPermissions: UserPermission;

  @OneToOne(() => VendorDetails, (vendor) => vendor.user)
  vendorDetails: VendorDetails;

  @OneToMany(() => VendorDocs, (doc) => doc.user)
  documents: VendorDocs[];

  @OneToMany(() => VendorMedicine, (vm) => vm.user)
  vendorMedicines: VendorMedicine[];

  @ApiPropertyOptional({ type: () => District, description: 'User district' })
  @ManyToOne(() => District, { nullable: true })
  @JoinColumn({ name: 'district_id' })
  district: District | null;

  @ApiPropertyOptional({ example: 1, description: 'District ID' })
  @Column({ nullable: true })
  district_id: number | null;

  @ApiPropertyOptional({ type: () => Facility, description: 'User facility' })
  @ManyToOne(() => Facility, { nullable: true })
  @JoinColumn({ name: 'facility_id' })
  facility: Facility | null;

  @ApiPropertyOptional({ example: 1, description: 'Facility ID' })
  @Column({ nullable: true })
  facility_id: number | null;

  @ApiProperty({
    enum: UserStatus,
    example: UserStatus.PENDING,
    description: 'User status',
  })
  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.PENDING,
  })
  status: UserStatus;

  @Column({ type: 'text', nullable: true })
  access_token: string | null;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Creation timestamp',
  })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({
    name: 'reset_password_token',
    type: 'varchar',
    length: 64,
    nullable: true,
  })
  @Index()
  resetPasswordToken: string | null;

  @Column({ name: 'reset_token_expiry', type: 'timestamptz', nullable: true })
  resetTokenExpiry: Date | null;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Last update timestamp',
  })
  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;

  @ApiPropertyOptional({ example: null, description: 'Deletion timestamp' })
  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;
}
