import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, Unique, UpdateDateColumn } from 'typeorm';
import { ComparisonEntity } from './comparison.entity';

@Entity({ name: 'comparison_items' })
@Unique('uq_comparison_items_comparison_position', ['comparisonId', 'position'])
@Check('chk_comparison_items_position', 'position BETWEEN 0 AND 2')
@Index('idx_comparison_items_comparison_created', ['comparisonId', 'createdAt'])
export class ComparisonItemEntity {
  @PrimaryColumn({ name: 'comparison_id', type: 'char', length: 36 })
  comparisonId!: string;

  @ManyToOne(() => ComparisonEntity, (comparison) => comparison.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'comparison_id', foreignKeyConstraintName: 'fk_comparison_items_comparisons' })
  comparison!: ComparisonEntity;

  @PrimaryColumn({ name: 'variant_id', type: 'char', length: 36 })
  variantId!: string;

  @Column({ name: 'position', type: 'tinyint', unsigned: true })
  position!: number;

  @Column({ name: 'last_known_product_id', type: 'char', length: 36 })
  lastKnownProductId!: string;

  @Column({ name: 'last_known_slug', type: 'varchar', length: 191 })
  lastKnownSlug!: string;

  @Column({ name: 'last_known_name', type: 'varchar', length: 255 })
  lastKnownName!: string;

  @Column({ name: 'last_known_color', type: 'varchar', length: 160, nullable: true })
  lastKnownColor!: string | null;

  @Column({ name: 'last_known_size', type: 'varchar', length: 160, nullable: true })
  lastKnownSize!: string | null;

  @Column({ name: 'last_known_memory', type: 'varchar', length: 160, nullable: true })
  lastKnownMemory!: string | null;

  @Column({ name: 'last_known_storage', type: 'varchar', length: 160, nullable: true })
  lastKnownStorage!: string | null;

  @Column({ name: 'last_known_image_url', type: 'varchar', length: 2048, nullable: true })
  lastKnownImageUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
