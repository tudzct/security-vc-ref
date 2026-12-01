import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type RegistrationState = 'PENDING_DELIVERY' | 'PENDING' | 'CONSUMED' | 'INVALIDATED';
@Entity('pending_registrations')
@Index('uq_pending_registrations_current_email', ['currentEmail'], { unique: true })
export class PendingRegistration {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' }) id!: string;
  @Column({ name: 'normalized_email', type: 'varchar', length: 254, nullable: true, collation: 'utf8mb4_bin' }) normalizedEmail!: string | null;
  @Column({ name: 'full_name', type: 'varchar', length: 100, nullable: true }) fullName!: string | null;
  @Column({ name: 'password_hash', type: 'varchar', length: 255, nullable: true, select: false }) passwordHash!: string | null;
  @Column({ name: 'terms_accepted_at', type: 'datetime', precision: 3, nullable: true }) termsAcceptedAt!: Date | null;
  @Column({ name: 'verification_code_hmac', type: 'char', length: 64, nullable: true, select: false, charset: 'ascii', collation: 'ascii_bin' }) verificationCodeHmac!: string | null;
  @Column({ name: 'issued_at', type: 'datetime', precision: 3 }) issuedAt!: Date;
  @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @Column({ name: 'verification_attempt_count', type: 'tinyint', unsigned: true, default: 0 }) verificationAttemptCount!: number;
  @Column({ name: 'code_version', type: 'int', unsigned: true, default: 1 }) codeVersion!: number;
  @Column({ name: 'last_send_attempt_at', type: 'datetime', precision: 3 }) lastSendAttemptAt!: Date;
  @Column({ name: 'resend_available_at', type: 'datetime', precision: 3 }) resendAvailableAt!: Date;
  @Column({ name: 'invalidated_at', type: 'datetime', precision: 3, nullable: true }) invalidatedAt!: Date | null;
  @Column({ name: 'invalidation_reason', type: 'varchar', length: 32, nullable: true }) invalidationReason!: string | null;
  @Column({ name: 'consumed_at', type: 'datetime', precision: 3, nullable: true }) consumedAt!: Date | null;
  @Column({ name: 'cleanup_eligible_at', type: 'datetime', precision: 3 }) cleanupEligibleAt!: Date;
  @Column({ type: 'varchar', length: 24 }) state!: RegistrationState;
  @Column({ name: 'is_current_registration', type: 'tinyint', default: 1 }) isCurrentRegistration!: boolean;
  @Column({ name: 'current_email', type: 'varchar', length: 254, nullable: true, insert: false, update: false, collation: 'utf8mb4_bin' }) currentEmail!: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
