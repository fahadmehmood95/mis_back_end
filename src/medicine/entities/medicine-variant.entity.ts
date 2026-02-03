import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Medicine } from './medicine.entity';
import { MedicineUnit } from 'src/common/enums/enums';

@Entity('medicine_variants')
export class MedicineVariant {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Medicine, (medicine) => medicine.variants, {
    onDelete: 'CASCADE',
    eager: true,
  })
  @JoinColumn({ name: 'medicine_id' })
  medicine: Medicine;

  @Column({ length: 50 })
  strength: string;

  @Column({
    type: 'enum',
    enum: MedicineUnit,
  })
  unit: MedicineUnit;
}
