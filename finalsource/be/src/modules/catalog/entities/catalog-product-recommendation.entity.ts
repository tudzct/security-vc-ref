import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';

export type CatalogRecommendationGroup = 'related' | 'accessories' | 'brand' | 'featured';

@Entity({ name: 'catalog_product_recommendations' })
@Index('uq_catalog_product_recommendations_order', ['sourceProductId', 'groupKey', 'sortOrder'], { unique: true })
@Index('idx_catalog_product_recommendations_target', ['targetProductId'])
export class CatalogProductRecommendationEntity {
  @PrimaryColumn('char', { name: 'source_product_id', length: 36 })
  sourceProductId!: string;

  @ManyToOne(() => CatalogProductEntity, (product) => product.recommendations, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'source_product_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_product_recommendations_source' })
  sourceProduct!: CatalogProductEntity;

  @PrimaryColumn('varchar', { name: 'group_key', length: 20 })
  groupKey!: CatalogRecommendationGroup;

  @PrimaryColumn('char', { name: 'target_product_id', length: 36 })
  targetProductId!: string;

  @ManyToOne(() => CatalogProductEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'target_product_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_product_recommendations_target' })
  targetProduct!: CatalogProductEntity;

  @Column('int', { name: 'sort_order', unsigned: true })
  sortOrder!: number;
}
