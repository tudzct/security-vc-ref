import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'customer_profiles' })
export class CustomerProfileEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('int', { name: 'revision', unsigned: true, default: 1 })
  revision!: number;

  @Column('varchar', { name: 'display_name', length: 100, nullable: true })
  displayName!: string | null;

  @Column('varchar', { name: 'username', length: 30, nullable: true })
  username!: string | null;

  @Column('varchar', { name: 'secondary_email', length: 254, nullable: true })
  secondaryEmail!: string | null;

  @Column('varchar', { name: 'phone', length: 16, nullable: true })
  phone!: string | null;

  @Column('char', { name: 'location_country_code', length: 2, nullable: true })
  locationCountryCode!: string | null;

  @Column('char', { name: 'location_region_code', length: 2, nullable: true })
  locationRegionCode!: string | null;

  @Column('char', { name: 'location_postal_code', length: 5, nullable: true })
  locationPostalCode!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
