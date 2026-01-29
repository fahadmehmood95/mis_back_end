import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { District } from '../../districts/entities/district.entity';

@Entity('divisions')
export class Division {
  @ApiProperty({ example: 1, description: 'Unique identifier' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Karachi Division', description: 'Division name' })
  @Column({ type: 'varchar', length: 255 })
  @Index({ unique: true })
  name: string;

  @OneToMany(() => District, (district) => district.division)
  districts: District[];
}
