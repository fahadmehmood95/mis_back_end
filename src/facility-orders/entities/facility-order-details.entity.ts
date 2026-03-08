import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { FacilityOrder } from './facility-order.entity';

@Entity('mis_facility_order_details')
export class FacilityOrderDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'mis_facility_order_id', type: 'int' })
  facilityOrderId: number;

  @ManyToOne(() => FacilityOrder, (order) => order.details)
  @JoinColumn({ name: 'mis_facility_order_id' })
  facilityOrder: FacilityOrder;

  @Column({ name: 'medicine_id', type: 'int' })
  medicineId: number;

  @ManyToOne(() => Medicine)
  @JoinColumn({ name: 'medicine_id' })
  medicine: Medicine;

  @Column({ name: 'medicine_variants_id', type: 'int' })
  medicineVariantId: number;

  @ManyToOne(() => MedicineVariant)
  @JoinColumn({ name: 'medicine_variants_id' })
  variant: MedicineVariant;

  @Column({ name: 'quantity', type: 'int' })
  quantity: number;
}
