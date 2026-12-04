import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'rate_limit_keys' })
@Index('uq_rate_limit_keys_scope_subject', ['scope', 'subjectHash'], { unique: true })
export class RateLimitKeyEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'scope', type: 'varchar', length: 32 })
  scope!: string;

  @Column({ name: 'subject_hash', type: 'char', length: 64 })
  subjectHash!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
