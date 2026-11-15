import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type SavedAddressType = 'billing' | 'shipping';

@Entity({ name: 'customer_saved_addresses' })
export class CustomerSavedAddressEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @Column({ name: 'address_type', type: 'varchar', length: 8 })
  addressType!: SavedAddressType;

  @Column({ name: 'revision', type: 'int', unsigned: true })
  revision!: number;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName!: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName!: string;

  @Column({ name: 'company', type: 'varchar', length: 100, nullable: true })
  company!: string | null;

  @Column({ name: 'address_line', type: 'varchar', length: 200 })
  addressLine!: string;

  @Column({ name: 'country_code', type: 'varchar', length: 40 })
  countryCode!: string;

  @Column({ name: 'region_code', type: 'varchar', length: 40 })
  regionCode!: string;

  @Column({ name: 'city_code', type: 'varchar', length: 40 })
  cityCode!: string;

  @Column({ name: 'postal_code', type: 'char', length: 5 })
  postalCode!: string;

  @Column({ name: 'email', type: 'varchar', length: 254 })
  email!: string;

  @Column({ name: 'phone', type: 'varchar', length: 16 })
  phone!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
