import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { BaseEntityInfo } from 'src/common/common.entities';
import { FacilityOrderStatus } from 'src/common/app.constants';
import { FacilityOrderDetails } from './facility-order-details.entity';

@Entity('mis_facility_order')
export class FacilityOrder extends BaseEntityInfo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'district_id', type: 'int' })
  districtId: number;

  @Column({ name: 'facility_id', type: 'int' })
  facilityId: number;

  @Column({ name: 'order_status', type: 'varchar' })
  orderStatus: FacilityOrderStatus;

  @Column({ name: 'order_number', type: 'varchar' })
  orderNumber: string;

  @OneToMany(() => FacilityOrderDetails, (detail) => detail.facilityOrder)
  details: FacilityOrderDetails[];
}
