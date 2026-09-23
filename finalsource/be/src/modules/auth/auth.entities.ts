import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'full_name', length: 100 }) fullName!: string;
  @Index('uq_customers_email', { unique: true }) @Column({ length: 254 }) email!: string;
  @Column({ name: 'password_hash', length: 60, select: false }) passwordHash!: string;
  @Column({ length: 16, default: 'ACTIVE' }) status!: string;
  @Column({ name: 'email_verified_at', type: 'datetime', precision: 3 }) emailVerifiedAt!: Date;
  @Column({ name: 'terms_accepted_at', type: 'datetime', precision: 3 }) termsAcceptedAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}

@Entity('pending_registrations')
@Index('idx_pending_state_email', ['state', 'emailLookupHash'])
export class PendingRegistration {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Index() @Column({ name: 'email_lookup_hash', type: 'binary', length: 32 }) emailLookupHash!: Buffer;
  @Column({ type: 'varchar', length: 254, nullable: true }) email!: string | null;
  @Column({ name: 'full_name', type: 'varchar', length: 100, nullable: true }) fullName!: string | null;
  @Column({ name: 'password_hash', type: 'varchar', length: 60, nullable: true, select: false }) passwordHash!: string | null;
  @Column({ name: 'terms_accepted_at', type: 'datetime', precision: 3, nullable: true }) termsAcceptedAt!: Date | null;
  @Column({ name: 'verification_code_hash', type: 'binary', length: 32, nullable: true, select: false }) verificationCodeHash!: Buffer | null;
  @Column({ length: 24 }) state!: string;
  @Column({ name: 'invalidation_reason', type: 'varchar', length: 32, nullable: true }) invalidationReason!: string | null;
  @Column({ name: 'issued_at', type: 'datetime', precision: 3 }) issuedAt!: Date;
  @Index() @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @Column({ name: 'verification_attempt_count', type: 'tinyint', unsigned: true, default: 0 }) verificationAttemptCount!: number;
  @Column({ name: 'code_version', type: 'int', unsigned: true, default: 1 }) codeVersion!: number;
  @Column({ name: 'last_send_attempt_at', type: 'datetime', precision: 3 }) lastSendAttemptAt!: Date;
  @Column({ name: 'resend_available_at', type: 'datetime', precision: 3 }) resendAvailableAt!: Date;
  @Column({ name: 'invalidated_at', type: 'datetime', precision: 3, nullable: true }) invalidatedAt!: Date | null;
  @Column({ name: 'consumed_at', type: 'datetime', precision: 3, nullable: true }) consumedAt!: Date | null;
  @Index() @Column({ name: 'cleanup_eligible_at', type: 'datetime', precision: 3 }) cleanupEligibleAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}

@Entity('rate_limit_events')
@Index('idx_rate_limit_scope_subject_time', ['scope', 'subjectHash', 'occurredAt'])
export class RateLimitEvent {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true }) id!: string;
  @Column({ length: 32 }) scope!: string;
  @Column({ name: 'subject_hash', type: 'binary', length: 32 }) subjectHash!: Buffer;
  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 }) occurredAt!: Date;
  @Index() @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
}

@Entity('customer_sessions')
export class CustomerSession {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Index('uq_customer_sessions_customer_id', { unique: true }) @Column({ name: 'customer_id', type: 'varchar', length: 36 }) customerId!: string;
  @Index('uq_customer_sessions_token_hash', { unique: true }) @Column({ name: 'token_hash', type: 'binary', length: 32, select: false }) tokenHash!: Buffer;
  @Index('idx_customer_sessions_expires_at') @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @ManyToOne(() => Customer, { nullable: false, onDelete: 'CASCADE' }) @JoinColumn({ name: 'customer_id', foreignKeyConstraintName: 'fk_customer_sessions_customers' }) customer!: Customer;
}

@Entity('password_recovery_requests')
export class PasswordRecoveryRequest {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Index('uq_password_recovery_requests_customer_id', { unique: true }) @Column({ name: 'customer_id', type: 'varchar', length: 36 }) customerId!: string;
  @Index('uq_password_recovery_requests_code_hash', { unique: true }) @Column({ name: 'code_hash', type: 'binary', length: 32, select: false }) codeHash!: Buffer;
  @Column({ length: 16, default: 'PENDING' }) state!: 'PENDING' | 'CONSUMED' | 'INVALIDATED';
  @Column({ name: 'issued_at', type: 'datetime', precision: 3 }) issuedAt!: Date;
  @Index('idx_password_recovery_requests_expires_at') @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @Column({ name: 'consumed_at', type: 'datetime', precision: 3, nullable: true }) consumedAt!: Date | null;
  @Column({ name: 'invalidated_at', type: 'datetime', precision: 3, nullable: true }) invalidatedAt!: Date | null;
  @Column({ name: 'invalidation_reason', type: 'varchar', length: 32, nullable: true }) invalidationReason!: string | null;
  @Index('idx_password_recovery_requests_cleanup_eligible_at') @Column({ name: 'cleanup_eligible_at', type: 'datetime', precision: 3 }) cleanupEligibleAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @ManyToOne(() => Customer, { nullable: false, onDelete: 'CASCADE' }) @JoinColumn({ name: 'customer_id', foreignKeyConstraintName: 'fk_password_recovery_requests_customers' }) customer!: Customer;
}
