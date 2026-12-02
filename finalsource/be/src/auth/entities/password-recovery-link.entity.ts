import { Check, Column, Entity, Index, PrimaryColumn, Unique } from 'typeorm';

export type PasswordRecoveryLinkStatus = 'ACTIVE' | 'SUPERSEDED' | 'CONSUMED' | 'EXPIRED';

@Entity('password_recovery_links')
@Unique('uq_password_recovery_links_code_hmac', ['codeHmac'])
@Index('idx_password_recovery_links_customer_status_issued', ['customerId', 'status', 'issuedAt'])
@Index('idx_password_recovery_links_expires_at', ['expiresAt'])
@Index('idx_password_recovery_links_cleanup_eligible_at', ['cleanupEligibleAt'])
@Check('chk_password_recovery_links_status', "status IN ('ACTIVE','SUPERSEDED','CONSUMED','EXPIRED')")
export class PasswordRecoveryLink {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  customerId!: string;

  @Column({ name: 'code_hmac', type: 'char', length: 64, select: false, charset: 'ascii', collation: 'ascii_bin' })
  codeHmac!: string;

  @Column({ type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin' })
  status!: PasswordRecoveryLinkStatus;

  @Column({ name: 'issued_at', type: 'datetime', precision: 3 })
  issuedAt!: Date;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @Column({ name: 'terminal_at', type: 'datetime', precision: 3, nullable: true })
  terminalAt!: Date | null;

  @Column({ name: 'cleanup_eligible_at', type: 'datetime', precision: 3 })
  cleanupEligibleAt!: Date;
}
