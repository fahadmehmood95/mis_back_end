import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { VendorDetails } from './vendor.entity';

@Entity({ name: 'mis_vendor_docs' })
export class VendorDocs {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', name: 'vendor_id' })
  vendorId: number;

  @ManyToOne(() => VendorDetails, (vendor) => vendor.documents, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'vendor_id' })
  vendor: VendorDetails;

  @Column({ type: 'varchar', length: 255, name: 'document_name' })
  documentName: string;

  @Column({ type: 'varchar', length: 500, name: 'document_path' })
  documentPath: string;
}
