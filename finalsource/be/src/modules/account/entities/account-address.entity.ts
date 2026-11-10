import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type AccountAddressType = 'billing' | 'shipping';

@Entity({ name: 'account_addresses' })
@Index('uq_account_addresses_customer_type', ['customerId', 'addressType'], { unique: true })
export class AccountAddressEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'customer_id', type: 'char', length: 36 }) customerId!: string;
  @Column({ name: 'address_type', type: 'varchar', length: 8 }) addressType!: AccountAddressType;
  @Column({ name: 'revision', type: 'int', unsigned: true }) revision!: number;
  @Column({ name: 'first_name', type: 'varchar', length: 100, select: false }) firstName!: string;
  @Column({ name: 'last_name', type: 'varchar', length: 100, select: false }) lastName!: string;
  @Column({ name: 'company', type: 'varchar', length: 100, nullable: true, select: false }) company!: string | null;
  @Column({ name: 'address_line', type: 'varchar', length: 200, select: false }) addressLine!: string;
  @Column({ name: 'country_code', type: 'varchar', length: 40, select: false }) countryCode!: string;
  @Column({ name: 'region_code', type: 'varchar', length: 40, select: false }) regionCode!: string;
  @Column({ name: 'city_code', type: 'varchar', length: 40, select: false }) cityCode!: string;
  @Column({ name: 'postal_code', type: 'char', length: 5, select: false }) postalCode!: string;
  @Column({ name: 'email', type: 'varchar', length: 254, select: false }) email!: string;
  @Column({ name: 'phone', type: 'varchar', length: 16, select: false }) phone!: string;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
