import { Check, Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('customer_saved_addresses')
@Index('uq_customer_saved_addresses_customer_type', ['customerId', 'type'], { unique: true })
@Check('chk_customer_saved_addresses_type', "`type` IN ('billing', 'shipping')")
@Check('chk_customer_saved_addresses_revision', '`revision` >= 1')
export class SavedAddress {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  customerId!: string;

  @Column({ type: 'varchar', length: 8, charset: 'ascii', collation: 'ascii_bin' })
  type!: 'billing' | 'shipping';

  @Column({ type: 'int', unsigned: true, default: 1 })
  revision!: number;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName!: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName!: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  company!: string | null;

  @Column({ name: 'address_line', type: 'varchar', length: 200 })
  addressLine!: string;

  @Column({ name: 'country_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  countryCode!: string;

  @Column({ name: 'region_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  regionCode!: string;

  @Column({ name: 'city_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  cityCode!: string;

  @Column({ name: 'postal_code', type: 'char', length: 5, charset: 'ascii', collation: 'ascii_bin' })
  postalCode!: string;

  @Column({ type: 'varchar', length: 254, collation: 'utf8mb4_bin', select: false })
  email!: string;

  @Column({ type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin', select: false })
  phone!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
