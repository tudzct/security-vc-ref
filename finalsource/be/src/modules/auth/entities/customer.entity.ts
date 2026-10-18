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

  @Column({ name: 'terms_accepted_at', type: 'datetime', precision: 3 })
  termsAcceptedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
