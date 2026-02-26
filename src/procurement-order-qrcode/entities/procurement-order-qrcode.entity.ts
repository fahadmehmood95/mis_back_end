import { MedicineQuantityType } from 'src/common/enums/enums';
import { BaseEntityInfo } from 'src/common/common.entities';
import { ProcurementOrder } from 'src/procurement_order/entities/procurement-order.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('mis_procurement_order_qrcode')
export class ProcurementOrderQrCodeScan extends BaseEntityInfo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'mis_procurement_order_id', type: 'int' })
  procurementOrderId: number;

  @ManyToOne(() => ProcurementOrder)
  @JoinColumn({ name: 'mis_procurement_order_id' })
  procurementOrder: ProcurementOrder;

  @Column({ name: 'medicine_id', type: 'int' })
  medicineId: number;

  @Column({ name: 'variant_id', type: 'int' })
  variantId: number;

  @Column({
    name: 'qr_code_by_dho_storekeeper',
    type: 'varchar',
    nullable: true,
  })
  qrCodeByDhoStorekeeper: string | null;

  @Column({ name: 'dho_store_keeper_id', type: 'int', nullable: true })
  dhoStoreKeeperId: number | null;

  @Column({ name: 'qr_code_by_vendor', type: 'varchar', nullable: true })
  qrCodeByVendor: string | null;

  @Column({ name: 'vendor_id', type: 'int', nullable: true })
  vendorId: number;

  @Column({ name: 'quantity', type: 'int' })
  quantity: number;

  @Column({ name: 'quantity_type', type: 'enum', enum: MedicineQuantityType })
  quantityType: MedicineQuantityType;
}
