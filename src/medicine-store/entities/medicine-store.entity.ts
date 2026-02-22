import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { District } from 'src/districts/entities/district.entity';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';

@Entity('mis_medicine_store')
export class MedicineStore {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'medicine_id', type: 'int' })
  medicineId: number;

  @ManyToOne(() => Medicine)
  @JoinColumn({ name: 'medicine_id' })
  medicine: Medicine;

  @Column({ name: 'variant_id', type: 'int' })
  variantId: number;

  @ManyToOne(() => MedicineVariant)
  @JoinColumn({ name: 'variant_id' })
  variant: MedicineVariant;

  @Column({ name: 'district_id', type: 'int' })
  districtId: number;

  @ManyToOne(() => District)
  @JoinColumn({ name: 'district_id' })
  district: District;

  @Column({ name: 'medicine_count', type: 'int' })
  medicineCount: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;
}
