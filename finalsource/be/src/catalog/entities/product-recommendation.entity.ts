import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

export type ProductRecommendationGroup = 'RELATED' | 'ACCESSORY' | 'BRAND' | 'FEATURED';

@Entity('product_recommendations')
@Index('uq_product_recommendations_source_group_order', ['sourceProductId', 'groupKey', 'displayOrder'], { unique: true })
@Index('uq_product_recommendations_source_group_target', ['sourceProductId', 'groupKey', 'targetProductId'], { unique: true })
export class ProductRecommendation {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'source_product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  sourceProductId!: string;

  @Column({ name: 'target_product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  targetProductId!: string;

  @Column({ name: 'group_key', type: 'varchar', length: 24, collation: 'ascii_bin' })
  groupKey!: ProductRecommendationGroup;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true })
  displayOrder!: number;
}
