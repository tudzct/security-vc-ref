import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CustomerEntity } from './customer.entity';

@Entity({ name: 'password_recovery_requests' })
@Index('uq_password_recovery_requests_customer_id', ['customerId'], { unique: true })
@Index('idx_password_recovery_requests_customer_id', ['customerId'])
@Index('uq_password_recovery_requests_code_digest', ['codeDigest'], { unique: true })
@Index('idx_password_recovery_requests_expires_at', ['expiresAt'])
export class PasswordRecoveryRequestEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @ManyToOne(() => CustomerEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', foreignKeyConstraintName: 'fk_password_recovery_requests_customers' })
  customer!: CustomerEntity;

  @Column({ name: 'code_digest', type: 'binary', length: 32, select: false })
  codeDigest!: Buffer;

  @Column({ name: 'issued_at', type: 'datetime', precision: 3 })
  issuedAt!: Date;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
