import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CatalogTagEntity } from './catalog-tag.entity';
import { ProductEntity } from './product.entity';

@Entity({ name: 'product_tags' })
@Index('idx_product_tags_tag_product', ['tagId', 'productId'])
export class ProductTagEntity {
  @PrimaryColumn({ name: 'product_id', type: 'char', length: 36 }) productId!: string;
  @PrimaryColumn({ name: 'tag_id', type: 'char', length: 36 }) tagId!: string;
  @ManyToOne(() => ProductEntity, (product) => product.productTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id', referencedColumnName: 'id' }) product!: ProductEntity;
  @ManyToOne(() => CatalogTagEntity, (tag) => tag.productTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tag_id', referencedColumnName: 'id' }) tag!: CatalogTagEntity;
}
