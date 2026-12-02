import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('product_variant_images')
@Index('idx_product_variant_images_variant_order', ['variantId', 'displayOrder', 'id'])
export class ProductVariantImage {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'variant_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  variantId!: string;

  @Column({ name: 'image_url', type: 'varchar', length: 512 })
  imageUrl!: string;

  @Column({ name: 'alt_text', type: 'varchar', length: 500 })
  altText!: string;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true, default: 0 })
  displayOrder!: number;
}
