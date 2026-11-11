import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';
import { CatalogTagEntity } from './catalog-tag.entity';

@Entity({ name: 'catalog_product_tags' })
@Index('idx_catalog_product_tags_tag_product', ['tagId', 'productId'])
export class CatalogProductTagEntity {
  @PrimaryColumn({ name: 'product_id', type: 'char', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, (product) => product.productTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id', foreignKeyConstraintName: 'fk_catalog_product_tags_products' })
  product!: CatalogProductEntity;

  @PrimaryColumn({ name: 'tag_id', type: 'bigint', unsigned: true })
  tagId!: string;

  @ManyToOne(() => CatalogTagEntity, (tag) => tag.productTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tag_id', foreignKeyConstraintName: 'fk_catalog_product_tags_tags' })
  tag!: CatalogTagEntity;
}
