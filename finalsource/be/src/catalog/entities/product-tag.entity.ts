import { Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('product_tags')
@Index('idx_product_tags_tag_product', ['tagId', 'productId'])
export class ProductTag {
  @PrimaryColumn({ name: 'product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  productId!: string;

  @PrimaryColumn({ name: 'tag_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  tagId!: string;
}
