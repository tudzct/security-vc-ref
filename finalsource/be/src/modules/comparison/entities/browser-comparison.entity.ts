import { CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn, Column } from 'typeorm';
import { BrowserComparisonItemEntity } from './browser-comparison-item.entity';

@Entity({ name: 'browser_comparisons' })
@Index('uq_browser_comparisons_context_token_hash', ['contextTokenHash'], { unique: true })
@Index('idx_browser_comparisons_expires_at', ['expiresAt'])
export class BrowserComparisonEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'context_token_hash', length: 64 })
  contextTokenHash!: string;

  @Column('datetime', { name: 'expires_at', precision: 3 })
  expiresAt!: Date;

  @OneToMany(() => BrowserComparisonItemEntity, (item) => item.comparison)
  items!: BrowserComparisonItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
