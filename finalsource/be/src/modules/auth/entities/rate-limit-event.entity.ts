import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { RateLimitScopeEntity } from './rate-limit-scope.entity';

@Entity({ name: 'rate_limit_events' })
@Index('idx_rate_limit_events_scope_occurred_at', ['scopeId', 'occurredAt'])
@Index('idx_rate_limit_events_expires_at', ['expiresAt'])
export class RateLimitEventEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'rate_limit_scope_id', type: 'bigint', unsigned: true })
  scopeId!: string;

  @ManyToOne(() => RateLimitScopeEntity, (scope) => scope.events, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rate_limit_scope_id', foreignKeyConstraintName: 'fk_rate_limit_events_rate_limit_scopes' })
  scope!: RateLimitScopeEntity;

  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 })
  occurredAt!: Date;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;
}
