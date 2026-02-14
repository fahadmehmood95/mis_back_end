import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { VendorDetails } from './vendor-details.entity';
import { User } from 'src/users/entities/user.entity';

@Entity({ name: 'mis_vendor_docs' })
export class VendorDocs {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', name: 'mis_user_id' })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mis_user_id' })
  user: User;

  @Column({ type: 'varchar', length: 255, name: 'document_name' })
  documentName: string;

  @Column({ type: 'varchar', length: 500, name: 'document_path' })
  documentPath: string;
}
