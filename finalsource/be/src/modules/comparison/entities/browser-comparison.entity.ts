import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserComparisonItemEntity } from './browser-comparison-item.entity';

@Entity({ name: 'browser_comparisons' })
@Index('uq_browser_comparisons_lookup_token_hash', ['lookupTokenHash'], { unique: true })
@Index('idx_browser_comparisons_expires_at', ['expiresAt'])
export class BrowserComparisonEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'lookup_token_hash', type: 'char', length: 64, select: false }) lookupTokenHash!: string;
  @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @OneToMany(() => BrowserComparisonItemEntity, (item) => item.comparison) items!: BrowserComparisonItemEntity[];
}
