import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('mis_procurement_order_details')
export class ProcurementOrderDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'mis_procurement_order_id', type: 'int' })
  procurementOrderId: number;

  @Column({ name: 'medicine_id', type: 'int' })
  medicineId: number;

  @Column({ name: 'medicine_variants_id', type: 'int' })
  medicineVariantId: number;

  @Column({ name: 'unit_price', type: 'float' })
  unitPrice: number;

  @Column({ name: 'quantity', type: 'int' })
  quantity: number;

  @Column({ name: 'total_price', type: 'float' })
  totalPrice: number;
}
