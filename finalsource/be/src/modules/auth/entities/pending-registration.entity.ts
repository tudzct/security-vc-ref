import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type PendingRegistrationState = 'PENDING_DELIVERY' | 'PENDING' | 'CONSUMED' | 'INVALIDATED';
export type InvalidationReason = 'ATTEMPTS_EXHAUSTED' | 'DELIVERY_FAILED' | 'DELIVERY_UNCERTAIN' | 'SUPERSEDED' | 'EXPIRED';

@Entity({ name: 'pending_registrations' })
@Index('idx_pending_registrations_state_expires_at', ['state', 'expiresAt'])
@Index('idx_pending_registrations_cleanup_eligible_at', ['cleanupEligibleAt'])
export class PendingRegistrationEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'normalized_email', type: 'varchar', length: 254, nullable: true, select: false })
  normalizedEmail!: string | null;

  @Column({ name: 'current_email_key', type: 'char', length: 64, nullable: true, unique: true })
  currentEmailKey!: string | null;

  @Column({ name: 'full_name', type: 'varchar', length: 100, nullable: true, select: false })
  fullName!: string | null;

  @Column({ name: 'password_hash', type: 'char', length: 60, nullable: true, select: false })
  passwordHash!: string | null;

  @Column({ name: 'terms_accepted_at', type: 'datetime', precision: 3, nullable: true })
  termsAcceptedAt!: Date | null;

  @Column({ name: 'verification_code_digest', type: 'char', length: 64, nullable: true, select: false })
  verificationCodeDigest!: string | null;

  @Column({ name: 'state', type: 'varchar', length: 24, default: 'PENDING_DELIVERY' })
  state!: PendingRegistrationState;

  @Column({ name: 'verification_attempt_count', type: 'tinyint', unsigned: true, default: 0 })
  verificationAttemptCount!: number;

  @Column({ name: 'code_version', type: 'int', unsigned: true, default: 1 })
  codeVersion!: number;

  @Column({ name: 'issued_at', type: 'datetime', precision: 3 })
  issuedAt!: Date;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @Column({ name: 'last_send_attempt_at', type: 'datetime', precision: 3 })
  lastSendAttemptAt!: Date;

  @Column({ name: 'resend_available_at', type: 'datetime', precision: 3 })
  resendAvailableAt!: Date;

  @Column({ name: 'invalidated_at', type: 'datetime', precision: 3, nullable: true })
  invalidatedAt!: Date | null;

  @Column({ name: 'invalidation_reason', type: 'varchar', length: 32, nullable: true })
  invalidationReason!: InvalidationReason | null;

  @Column({ name: 'consumed_at', type: 'datetime', precision: 3, nullable: true })
  consumedAt!: Date | null;

  @Column({ name: 'cleanup_eligible_at', type: 'datetime', precision: 3, nullable: true })
  cleanupEligibleAt!: Date | null;

  @Column({ name: 'secrets_erased_at', type: 'datetime', precision: 3, nullable: true })
  secretsErasedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
