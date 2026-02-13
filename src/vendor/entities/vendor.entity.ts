import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { MisVendorDocs } from './vendorDocs.entity';
import { VendorMedicine } from 'src/vendor-medicines/entities/vendor-medicines.entity';

@Entity({ name: 'mis_vendor_details' })
export class MisVendor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', name: 'mis_user_id', unique: true })
  misUserId: number;

  @Column({ type: 'varchar', length: 15 })
  cnic: string;

  @Column({ type: 'varchar', length: 100, name: 'first_name' })
  firstName: string;

  @Column({ type: 'varchar', length: 100, name: 'last_name' })
  lastName: string;

  @Column({ type: 'varchar', length: 255, name: 'company_name' })
  companyName: string;

  @Column({ type: 'varchar', length: 100, name: 'license_registration_no' })
  licenseRegistrationNo: string;

  @Column({ type: 'varchar', length: 100, name: 'tax_ntn_no' })
  taxNtnNo: string;

  @Column({ type: 'varchar', length: 20, name: 'phone_number' })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'text', name: 'bank_account_details' })
  bankAccountDetails: string;

  @OneToMany(() => MisVendorDocs, (doc) => doc.vendor)
  documents: MisVendorDocs[];

  @OneToMany(() => VendorMedicine, (vendorMedicine) => vendorMedicine.vendor)
  vendorMedicines: VendorMedicine[];
}
