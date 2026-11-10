import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CustomerEntity } from './customer.entity';

@Entity({ name: 'auth_sessions' })
@Index('uq_auth_sessions_token_digest', ['tokenDigest'], { unique: true })
@Index('idx_auth_sessions_expires_at', ['expiresAt'])
@Index('idx_auth_sessions_customer_expires_at', ['customerId', 'expiresAt'])
export class AuthSessionEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @Column({ name: 'token_digest', type: 'char', length: 64, select: false })
  tokenDigest!: string;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @ManyToOne(() => CustomerEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'id' })
  customer!: CustomerEntity;
}
