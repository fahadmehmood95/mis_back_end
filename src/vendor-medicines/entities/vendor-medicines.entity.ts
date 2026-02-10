import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Unique,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BaseEntityInfo } from 'src/common/common.entities';
import { MisVendor } from 'src/vendor/entities/vendor.entity';

@Entity('mis_vendor_medicines')
@Unique(['medicineId', 'variantId', 'contractYear'])
export class VendorMedicine extends BaseEntityInfo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'vendor_id', type: 'int' })
  vendorId: number;

  @Column({ name: 'mis_user_id', type: 'int' })
  userId: number;

  @Column({ name: 'medicine_id', type: 'int' })
  medicineId: number;

  @Column({ name: 'medicine_variant_id', type: 'int' })
  variantId: number;

  @Column({ name: 'unit_price', type: 'float' })
  unitPrice: number;

  @Column({ name: 'contract_year', type: 'varchar' })
  contractYear: string;

  @Column({ name: 'contract_start_date', type: 'date' })
  contractStartDate: Date;

  @Column({ name: 'contract_end_date', type: 'date' })
  contractEndDate: Date;

  @ManyToOne(() => MisVendor, (vendor) => vendor.vendorMedicines, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'vendor_id' })
  vendor: MisVendor;
}
