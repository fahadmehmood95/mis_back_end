import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { BaseEntityInfo } from 'src/common/common.entities';
import { OrderProcurementStatus } from 'src/common/app.constants';

@Entity('mis_procurement_order')
export class ProcurementOrder extends BaseEntityInfo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'vendor_id', type: 'int' })
  vendorId: number;
  // this is the id of the vendor against whom the order is generated
  @Column({ name: 'mis_user_id', type: 'int' })
  userId: number;

  @Column({ name: 'order_status', type: 'enum', enum: OrderProcurementStatus })
  orderStatus: OrderProcurementStatus;

  @Column({ name: 'order_number', type: 'string' })
  orderNumber: string;
}
