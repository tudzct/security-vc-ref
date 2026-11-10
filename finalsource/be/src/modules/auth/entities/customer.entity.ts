import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'customers' })
export class CustomerEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'full_name', type: 'varchar', length: 100 })
  fullName!: string;

  @Column({ name: 'email', type: 'varchar', length: 254, unique: true })
  email!: string;

  @Column({ name: 'password_hash', type: 'char', length: 60, select: false })
  passwordHash!: string;

  @Column({ name: 'status', type: 'varchar', length: 16, default: 'ACTIVE' })
  status!: 'ACTIVE';

  @Column({ name: 'email_verified_at', type: 'datetime', precision: 3 })
  emailVerifiedAt!: Date;

  @Column({ name: 'profile_revision', type: 'int', unsigned: true, default: 0 })
  profileRevision!: number;

  @Column({ name: 'display_name', type: 'varchar', length: 100, nullable: true, select: false })
  displayName!: string | null;

  @Column({ name: 'username', type: 'varchar', length: 30, nullable: true, select: false })
  username!: string | null;

  @Column({ name: 'secondary_email', type: 'varchar', length: 254, nullable: true, select: false })
  secondaryEmail!: string | null;

  @Column({ name: 'phone', type: 'varchar', length: 16, nullable: true, select: false })
  phone!: string | null;

  @Column({ name: 'profile_country_code', type: 'char', length: 2, nullable: true, select: false })
  profileCountryCode!: string | null;

  @Column({ name: 'profile_region_code', type: 'varchar', length: 8, nullable: true, select: false })
  profileRegionCode!: string | null;

  @Column({ name: 'profile_postal_code', type: 'varchar', length: 16, nullable: true, select: false })
  profilePostalCode!: string | null;

  @Column({ name: 'avatar_url', type: 'varchar', length: 512, nullable: true, select: false })
  avatarUrl!: string | null;

  @Column({ name: 'terms_accepted_at', type: 'datetime', precision: 3 })
  termsAcceptedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
