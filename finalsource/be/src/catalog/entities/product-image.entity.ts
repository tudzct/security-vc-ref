import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('product_images')
@Index('idx_product_images_product_order', ['productId', 'displayOrder', 'id'])
export class ProductImage {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  productId!: string;

  @Column({ name: 'image_url', type: 'varchar', length: 512 })
  imageUrl!: string;

  @Column({ name: 'alt_text', type: 'varchar', length: 500 })
  altText!: string;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true, default: 0 })
  displayOrder!: number;
}
