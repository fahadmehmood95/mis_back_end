import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { BaseEntityInfo } from 'src/common/common.entities';

@Entity('mis_vendor_medicines')
export class VendorMedicine extends BaseEntityInfo {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'mis_user_id', type: 'int' })
    userId: number;

    @Column({ name: 'medicine_id', type: 'int' })
    medicineId: number;

    @Column({ type: 'int' })
    count: number;

    @Column({ name: 'unit_price', type: 'float' })
    unitPrice: number;
}
