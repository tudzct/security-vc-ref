import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'customers' })
@Index('uq_customers_email', ['email'], { unique: true })
export class CustomerEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('varchar', { name: 'full_name', length: 100 })
  fullName!: string;

  @Column('varchar', { name: 'email', length: 254 })
  email!: string;

  @Column('varchar', { name: 'password_hash', length: 60 })
  passwordHash!: string;

  @Column('varchar', { name: 'status', length: 16, default: 'ACTIVE' })
  status!: 'ACTIVE';

  @Column('datetime', { name: 'email_verified_at', precision: 3 })
  emailVerifiedAt!: Date;

  @Column('datetime', { name: 'terms_accepted_at', precision: 3 })
  termsAcceptedAt!: Date;

  @Column('datetime', { name: 'sessions_invalidated_at', precision: 3, nullable: true })
  sessionsInvalidatedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
