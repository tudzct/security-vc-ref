import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'customers' })
export class CustomerEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'full_name', type: 'varchar', length: 100 })
  fullName!: string;

  @Column({ name: 'email', type: 'varchar', length: 254 })
  email!: string;

  @Column({ name: 'normalized_email', type: 'varchar', length: 254, unique: true })
  normalizedEmail!: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 60, select: false })
  passwordHash!: string;

  @Column({ name: 'status', type: 'varchar', length: 16, default: 'ACTIVE' })
  status!: 'ACTIVE' | 'INACTIVE';

  @Column({ name: 'email_verified_at', type: 'datetime', precision: 3, nullable: true })
  emailVerifiedAt!: Date | null;

  @Column({ name: 'profile_revision', type: 'int', unsigned: true, default: 0 })
  profileRevision!: number;

  @Column({ name: 'display_name', type: 'varchar', length: 100, nullable: true })
  displayName!: string | null;

  @Column({ name: 'username', type: 'varchar', length: 30, nullable: true })
  username!: string | null;

  @Column({ name: 'secondary_email', type: 'varchar', length: 254, nullable: true })
  secondaryEmail!: string | null;

  @Column({ name: 'phone', type: 'varchar', length: 16, nullable: true })
  phone!: string | null;

  @Column({ name: 'profile_country_code', type: 'char', length: 2, nullable: true })
  profileCountryCode!: string | null;

  @Column({ name: 'profile_region_code', type: 'char', length: 2, nullable: true })
  profileRegionCode!: string | null;

  @Column({ name: 'profile_postal_code', type: 'char', length: 5, nullable: true })
  profilePostalCode!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
