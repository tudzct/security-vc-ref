import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'rate_limit_events' })
@Index('idx_rate_limit_events_key_time', ['rateLimitKeyId', 'occurredAt'])
export class RateLimitEventEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'rate_limit_key_id', type: 'bigint', unsigned: true })
  rateLimitKeyId!: string;

  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 })
  occurredAt!: Date;
}
