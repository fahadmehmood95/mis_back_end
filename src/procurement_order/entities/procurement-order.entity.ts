import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { BaseEntityInfo } from 'src/common/common.entities';
import { OrderProcurementStatus } from 'src/common/app.constants';
import { ProcurementOrderDetails } from './procurement-order-details.entity';

@Entity('mis_procurement_order')
export class ProcurementOrder extends BaseEntityInfo {
  @PrimaryGeneratedColumn()
  id: number;

  // this is the id of the vendor against whom the order is generated
  @Column({ name: 'mis_user_id', type: 'int' })
  userId: number;

  @Column({ name: 'district_id', type: 'int' })
  districtId: number;

  @Column({ name: 'order_status', type: 'enum', enum: OrderProcurementStatus })
  orderStatus: OrderProcurementStatus;

  @Column({ name: 'order_number', type: 'varchar' })
  orderNumber: string;

  @Column({ name: 'completion_date', type: 'date' })
  completionDate: Date;

  @OneToMany(() => ProcurementOrderDetails, (detail) => detail.order)
  details: ProcurementOrderDetails[];
}
