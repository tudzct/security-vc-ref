import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type PendingRegistrationState = 'PENDING_DELIVERY' | 'PENDING' | 'CONSUMED' | 'INVALIDATED';

@Entity({ name: 'pending_registrations' })
@Index('uq_pending_registrations_current_email', ['currentRegistrationEmail'], { unique: true })
@Index('idx_pending_registrations_email', ['email'])
@Index('idx_pending_registrations_state_expiry', ['state', 'expiresAt'])
@Index('idx_pending_registrations_cleanup', ['cleanupEligibleAt'])
export class PendingRegistrationEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('varchar', { name: 'current_registration_email', length: 254, nullable: true })
  currentRegistrationEmail!: string | null;

  @Column('varchar', { name: 'email', length: 254, nullable: true })
  email!: string | null;

  @Column('varchar', { name: 'full_name', length: 100, nullable: true })
  fullName!: string | null;

  @Column('varchar', { name: 'password_hash', length: 60, nullable: true })
  passwordHash!: string | null;

  @Column('datetime', { name: 'terms_accepted_at', precision: 3, nullable: true })
  termsAcceptedAt!: Date | null;

  @Column('char', { name: 'verification_code_hash', length: 64, nullable: true })
  verificationCodeHash!: string | null;

  @Column('datetime', { name: 'issued_at', precision: 3 })
  issuedAt!: Date;

  @Column('datetime', { name: 'expires_at', precision: 3 })
  expiresAt!: Date;

  @Column('tinyint', { name: 'verification_attempt_count', unsigned: true, default: 0 })
  verificationAttemptCount!: number;

  @Column('int', { name: 'code_version', unsigned: true, default: 1 })
  codeVersion!: number;

  @Column('datetime', { name: 'last_send_attempt_at', precision: 3, nullable: true })
  lastSendAttemptAt!: Date | null;

  @Column('datetime', { name: 'resend_available_at', precision: 3, nullable: true })
  resendAvailableAt!: Date | null;

  @Column('varchar', { name: 'state', length: 24, default: 'PENDING_DELIVERY' })
  state!: PendingRegistrationState;

  @Column('datetime', { name: 'invalidated_at', precision: 3, nullable: true })
  invalidatedAt!: Date | null;

  @Column('varchar', { name: 'invalidation_reason', length: 32, nullable: true })
  invalidationReason!: string | null;

  @Column('datetime', { name: 'consumed_at', precision: 3, nullable: true })
  consumedAt!: Date | null;

  @Column('datetime', { name: 'cleanup_eligible_at', precision: 3, nullable: true })
  cleanupEligibleAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
