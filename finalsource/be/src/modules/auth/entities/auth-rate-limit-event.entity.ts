import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { AuthRateLimitSubjectEntity, RateLimitScope } from './auth-rate-limit-subject.entity';

@Entity({ name: 'auth_rate_limit_events' })
@Index('idx_auth_rate_limit_events_window', ['scope', 'subjectHash', 'occurredAt'])
export class AuthRateLimitEventEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'scope', type: 'varchar', length: 32 })
  scope!: RateLimitScope;

  @Column({ name: 'subject_hash', type: 'char', length: 64 })
  subjectHash!: string;

  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 })
  occurredAt!: Date;

  @ManyToOne(() => AuthRateLimitSubjectEntity, { onDelete: 'CASCADE' })
  @JoinColumn([
    { name: 'scope', referencedColumnName: 'scope' },
    { name: 'subject_hash', referencedColumnName: 'subjectHash' },
  ])
  subject!: AuthRateLimitSubjectEntity;
}
