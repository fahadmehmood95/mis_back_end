import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { District } from '../../districts/entities/district.entity';
import { UC } from 'src/uc/entities/uc.entity';

@Entity('talukas')
export class Taluka {
  @ApiProperty({ example: 1, description: 'Unique identifier' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Gulshan', description: 'Taluka name' })
  @Column({ length: 255 })
  name: string;

  @ApiPropertyOptional({ type: () => District, description: 'Parent district' })
  @ManyToOne(() => District, (district) => district.talukas, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'district_id' })
  district: District;

  @OneToMany(() => UC, (uc) => uc.taluka)
  ucs: UC[];
}
