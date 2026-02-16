import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProcurementOrder } from './procurement-order.entity';
import { Medicine } from 'src/medicine/entities/medicine.entity';
import { MedicineVariant } from 'src/medicine/entities/medicine-variant.entity';

@Entity('mis_procurement_order_details')
export class ProcurementOrderDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'mis_procurement_order_id', type: 'int' })
  procurementOrderId: number;

  @ManyToOne(() => ProcurementOrder, (order) => order.details, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mis_procurement_order_id' })
  order: ProcurementOrder;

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

  @Column({ name: 'unit_price', type: 'float' })
  unitPrice: number;

  @Column({ name: 'quantity', type: 'int' })
  quantity: number;

  @Column({ name: 'total_price', type: 'float' })
  totalPrice: number;
}
