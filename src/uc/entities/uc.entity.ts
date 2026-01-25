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

@Entity('ucs')
export class UC {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('uc_name_index')
  @Column({ length: 255 })
  name: string;

  @ManyToOne(() => Taluka, (taluka) => taluka.ucs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'taluka_id' })
  taluka: Taluka;
}
