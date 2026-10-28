import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CustomerEntity } from './customer.entity';

export type PasswordRecoveryState = 'PENDING_DELIVERY' | 'ACTIVE' | 'CONSUMED' | 'INVALIDATED';
export type PasswordRecoveryInvalidationReason = 'SUPERSEDED' | 'DELIVERY_FAILED' | 'DELIVERY_UNCERTAIN' | 'ACCOUNT_INELIGIBLE' | 'PASSWORD_RESET' | 'PASSWORD_CHANGE';

@Entity({ name: 'password_recovery_requests' })
@Index('uq_password_recovery_requests_current_customer_id', ['currentCustomerId'], { unique: true })
@Index('uq_password_recovery_requests_token_digest', ['tokenDigest'], { unique: true })
@Index('idx_password_recovery_requests_state_expires_at', ['state', 'expiresAt'])
@Index('idx_password_recovery_requests_customer_state_expires_at', ['customerId', 'state', 'expiresAt'])
@Index('idx_password_recovery_requests_cleanup_eligible_at', ['cleanupEligibleAt'])
export class PasswordRecoveryRequestEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @Column({ name: 'current_customer_id', type: 'char', length: 36, nullable: true })
  currentCustomerId!: string | null;

  @Column({ name: 'token_digest', type: 'char', length: 64, select: false })
  tokenDigest!: string;

  @Column({ name: 'state', type: 'varchar', length: 24, default: 'PENDING_DELIVERY' })
  state!: PasswordRecoveryState;

  @Column({ name: 'issued_at', type: 'datetime', precision: 3 })
  issuedAt!: Date;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @Column({ name: 'consumed_at', type: 'datetime', precision: 3, nullable: true })
  consumedAt!: Date | null;

  @Column({ name: 'invalidated_at', type: 'datetime', precision: 3, nullable: true })
  invalidatedAt!: Date | null;

  @Column({ name: 'invalidation_reason', type: 'varchar', length: 32, nullable: true })
  invalidationReason!: PasswordRecoveryInvalidationReason | null;

  @Column({ name: 'cleanup_eligible_at', type: 'datetime', precision: 3 })
  cleanupEligibleAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;

  @ManyToOne(() => CustomerEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'id' })
  customer!: CustomerEntity;
}
