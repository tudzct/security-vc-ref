import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
@Entity('rate_limit_events')
@Index('idx_rate_limit_events_scope_group_time', ['rateLimitScopeId', 'actionGroup', 'occurredAt'])
export class RateLimitEvent {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true }) id!: string;
  @Column({ name: 'rate_limit_scope_id', type: 'bigint', unsigned: true }) rateLimitScopeId!: string;
  @Column({ name: 'action_group', type: 'varchar', length: 24 }) actionGroup!: string;
  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 }) occurredAt!: Date;
  @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
}
