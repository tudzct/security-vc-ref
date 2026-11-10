import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserComparisonEntity } from './browser-comparison.entity';

@Entity({ name: 'browser_comparison_items' })
@Index('uq_browser_comparison_items_comparison_variant', ['comparisonId', 'variantId'], { unique: true })
@Index('uq_browser_comparison_items_comparison_position', ['comparisonId', 'position'], { unique: true })
@Index('idx_browser_comparison_items_variant_id', ['variantId'])
@Check('chk_browser_comparison_items_position', '`position` BETWEEN 1 AND 3')
export class BrowserComparisonItemEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'comparison_id', type: 'char', length: 36 }) comparisonId!: string;
  @Column({ name: 'variant_id', type: 'char', length: 36 }) variantId!: string;
  @Column({ name: 'position', type: 'tinyint', unsigned: true }) position!: number;
  @Column({ name: 'last_known_product_id', type: 'char', length: 36 }) lastKnownProductId!: string;
  @Column({ name: 'last_known_slug', type: 'varchar', length: 160 }) lastKnownSlug!: string;
  @Column({ name: 'last_known_name', type: 'varchar', length: 255 }) lastKnownName!: string;
  @Column({ name: 'last_known_color', type: 'varchar', length: 100, nullable: true }) lastKnownColor!: string | null;
  @Column({ name: 'last_known_size', type: 'varchar', length: 100, nullable: true }) lastKnownSize!: string | null;
  @Column({ name: 'last_known_memory', type: 'varchar', length: 100, nullable: true }) lastKnownMemory!: string | null;
  @Column({ name: 'last_known_storage', type: 'varchar', length: 100, nullable: true }) lastKnownStorage!: string | null;
  @Column({ name: 'last_known_image_url', type: 'varchar', length: 512, nullable: true }) lastKnownImageUrl!: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @ManyToOne(() => BrowserComparisonEntity, (comparison) => comparison.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'comparison_id' }) comparison!: BrowserComparisonEntity;
}
