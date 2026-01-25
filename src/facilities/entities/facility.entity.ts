import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { District } from '../../districts/entities/district.entity';

@Entity('facilities')
@Index('facility_code_index', ['code'], { unique: true })
@Index('facility_name_index', ['name'])
export class Facility {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'numeric', unique: true })
  code: number;

  @ManyToOne(() => District, (district) => district.facilities)
  @JoinColumn({ name: 'district_id' })
  district: District;

  @Column({ type: 'varchar', length: 10, nullable: true })
  facility_type?: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  managed_by?: string;

  @Column({ type: 'boolean', default: false, nullable: true })
  is_24_7?: boolean;

  @Column({ type: 'boolean', default: false, nullable: true })
  bmu?: boolean;

  @Column({ type: 'boolean', default: false, nullable: true })
  otp?: boolean;

  @Column({ type: 'boolean', default: false, nullable: true })
  nsc?: boolean;

  @Column({ type: 'float', nullable: true })
  lat?: number;

  @Column({ type: 'float', nullable: true })
  long?: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
