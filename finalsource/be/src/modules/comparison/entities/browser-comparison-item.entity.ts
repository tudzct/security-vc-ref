import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserComparisonEntity } from './browser-comparison.entity';

export interface ComparisonVariantOptions {
  color: string | null;
  size: string | null;
  memory: string | null;
  storage: string | null;
}

@Entity({ name: 'browser_comparison_items' })
@Index('idx_browser_comparison_items_comparison_position', ['comparisonId', 'position'])
export class BrowserComparisonItemEntity {
  @PrimaryColumn('char', { name: 'comparison_id', length: 36 })
  comparisonId!: string;

  @PrimaryColumn('char', { name: 'variant_id', length: 36 })
  variantId!: string;

  @ManyToOne(() => BrowserComparisonEntity, (comparison) => comparison.items, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'comparison_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_browser_comparison_items_browser_comparisons' })
  comparison!: BrowserComparisonEntity;

  @Column('char', { name: 'product_id', length: 36 })
  productId!: string;

  @Column('varchar', { name: 'slug', length: 160 })
  slug!: string;

  @Column('varchar', { name: 'name', length: 255 })
  name!: string;

  @Column('json', { name: 'options' })
  options!: ComparisonVariantOptions;

  @Column('varchar', { name: 'image_url', length: 2048, nullable: true })
  imageUrl!: string | null;

  @Column('int', { name: 'position', unsigned: true })
  position!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
