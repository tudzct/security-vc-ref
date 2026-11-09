import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CustomerEntity } from './customer.entity';

@Entity({ name: 'browser_sessions' })
@Index('uq_browser_sessions_token_digest', ['tokenDigest'], { unique: true })
@Index('idx_browser_sessions_customer_id', ['customerId'])
@Index('idx_browser_sessions_expires_at', ['expiresAt'])
export class BrowserSessionEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @ManyToOne(() => CustomerEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', foreignKeyConstraintName: 'fk_browser_sessions_customers' })
  customer!: CustomerEntity;

  @Column({ name: 'token_digest', type: 'binary', length: 32, select: false })
  tokenDigest!: Buffer;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
