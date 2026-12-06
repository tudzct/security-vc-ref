import { CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';
import { CatalogTagEntity } from './catalog-tag.entity';

@Entity({ name: 'catalog_product_tags' })
@Index('idx_catalog_product_tags_tag_product', ['tagId', 'productId'])
export class CatalogProductTagEntity {
  @PrimaryColumn('char', { name: 'product_id', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, (product) => product.tagLinks, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_product_tags_products' })
  product!: CatalogProductEntity;

  @PrimaryColumn('char', { name: 'tag_id', length: 36 })
  tagId!: string;

  @ManyToOne(() => CatalogTagEntity, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'tag_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_product_tags_tags' })
  tag!: CatalogTagEntity;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
