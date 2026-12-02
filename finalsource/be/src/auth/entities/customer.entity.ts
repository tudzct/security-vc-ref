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
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
