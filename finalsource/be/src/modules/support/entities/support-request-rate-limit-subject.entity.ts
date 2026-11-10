import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

export type SupportRateLimitScope = 'EMAIL' | 'CLIENT_IP';

@Entity({ name: 'support_request_rate_limit_subjects' })
@Index('uq_support_request_rate_limit_subjects_scope_hash', ['scope', 'subjectHash'], { unique: true })
export class SupportRequestRateLimitSubjectEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'scope', type: 'varchar', length: 16 })
  scope!: SupportRateLimitScope;

  @Column({ name: 'subject_hash', type: 'char', length: 64, select: false })
  subjectHash!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
