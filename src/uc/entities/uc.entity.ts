import { Taluka } from 'src/taluka/entities/taluka.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('ucs')
export class UC {
  @ApiProperty({ example: 1, description: 'Unique identifier' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'UC-1', description: 'Union Council name' })
  @Index('uc_name_index')
  @Column({ length: 255 })
  name: string;

  @ApiPropertyOptional({ type: () => Taluka, description: 'Parent taluka' })
  @ManyToOne(() => Taluka, (taluka) => taluka.ucs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'taluka_id' })
  taluka: Taluka;
}
