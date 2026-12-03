import { Column, CreateDateColumn, Entity, PrimaryColumn, Unique, UpdateDateColumn } from 'typeorm';

@Entity('customers')
@Unique('uq_customers_email', ['email'])
export class Customer {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' }) id!: string;
  @Column({ name: 'full_name', type: 'varchar', length: 100 }) fullName!: string;
  @Column({ type: 'varchar', length: 254, collation: 'utf8mb4_bin' }) email!: string;
  @Column({ name: 'password_hash', type: 'varchar', length: 255, select: false }) passwordHash!: string;
  @Column({ type: 'varchar', length: 24 }) status!: 'ACTIVE';
  @Column({ name: 'email_verified_at', type: 'datetime', precision: 3 }) emailVerifiedAt!: Date;
  @Column({ name: 'terms_accepted_at', type: 'datetime', precision: 3 }) termsAcceptedAt!: Date;
  @Column({ name: 'session_version', type: 'int', unsigned: true, default: 0 }) sessionVersion!: number;
  @Column({ name: 'display_name', type: 'varchar', length: 100, nullable: true }) displayName!: string | null;
  @Column({ type: 'varchar', length: 30, charset: 'ascii', collation: 'ascii_bin', nullable: true }) username!: string | null;
  @Column({ name: 'secondary_email', type: 'varchar', length: 254, collation: 'utf8mb4_bin', nullable: true }) secondaryEmail!: string | null;
  @Column({ type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin', nullable: true }) phone!: string | null;
  @Column({ name: 'country_code', type: 'char', length: 2, charset: 'ascii', collation: 'ascii_bin', nullable: true }) countryCode!: string | null;
  @Column({ name: 'region_code', type: 'varchar', length: 2, charset: 'ascii', collation: 'ascii_bin', nullable: true }) regionCode!: string | null;
  @Column({ name: 'postal_code', type: 'char', length: 5, charset: 'ascii', collation: 'ascii_bin', nullable: true }) postalCode!: string | null;
  @Column({ name: 'profile_revision', type: 'int', unsigned: true, default: 0 }) profileRevision!: number;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
