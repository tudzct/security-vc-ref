import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity({ name: 'recovery_links' })
@Index('uq_recovery_links_code_hash', ['codeHash'], { unique: true })
@Index('idx_recovery_links_customer_state_expiry', ['customerId', 'invalidatedAt', 'consumedAt', 'expiresAt'])
export class RecoveryLinkEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'customer_id', length: 36 })
  customerId!: string;

  @Column('char', { name: 'code_hash', length: 64 })
  codeHash!: string;

  @Column('datetime', { name: 'issued_at', precision: 3 })
  issuedAt!: Date;

  @Column('datetime', { name: 'expires_at', precision: 3 })
  expiresAt!: Date;

  @Column('datetime', { name: 'consumed_at', precision: 3, nullable: true })
  consumedAt!: Date | null;

  @Column('datetime', { name: 'invalidated_at', precision: 3, nullable: true })
  invalidatedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
