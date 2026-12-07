import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type SavedAddressType = 'billing' | 'shipping';

@Entity({ name: 'customer_saved_addresses' })
@Index('uq_customer_saved_addresses_customer_type', ['customerId', 'type'], { unique: true })
export class CustomerSavedAddressEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'customer_id', length: 36 })
  customerId!: string;

  @Column('varchar', { name: 'address_type', length: 8 })
  type!: SavedAddressType;

  @Column('int', { name: 'revision', unsigned: true, default: 1 })
  revision!: number;

  @Column('varchar', { name: 'first_name', length: 100 })
  firstName!: string;

  @Column('varchar', { name: 'last_name', length: 100 })
  lastName!: string;

  @Column('varchar', { name: 'company', length: 100, nullable: true })
  company!: string | null;

  @Column('varchar', { name: 'address_line', length: 200 })
  addressLine!: string;

  @Column('varchar', { name: 'country_code', length: 40 })
  countryCode!: string;

  @Column('varchar', { name: 'region_code', length: 40 })
  regionCode!: string;

  @Column('varchar', { name: 'city_code', length: 40 })
  cityCode!: string;

  @Column('char', { name: 'postal_code', length: 5 })
  postalCode!: string;

  @Column('varchar', { name: 'email', length: 254 })
  email!: string;

  @Column('varchar', { name: 'phone', length: 16 })
  phone!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
