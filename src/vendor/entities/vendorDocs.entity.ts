import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { MisVendor } from './vendor.entity';

@Entity({ name: 'mis_vendor_docs' })
export class MisVendorDocs {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', name: 'mis_vendor_id' })
  misVendorId: number;

  @ManyToOne(() => MisVendor, (vendor) => vendor.documents, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mis_vendor_id' })
  vendor: MisVendor;

  @Column({ type: 'varchar', length: 255, name: 'document_name' })
  documentName: string;

  @Column({ type: 'varchar', length: 500, name: 'document_path' })
  documentPath: string;
}
