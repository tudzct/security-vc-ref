import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('browser_cart_items')
@Index('uq_browser_cart_items_cart_variant', ['cartId', 'variantId'], { unique: true })
@Index('uq_browser_cart_items_cart_order', ['cartId', 'displayOrder'], { unique: true })
@Index('idx_browser_cart_items_cart_order', ['cartId', 'displayOrder', 'id'])
export class BrowserCartItem {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'cart_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  cartId!: string;

  @Column({ name: 'variant_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  variantId!: string;

  @Column({ name: 'last_known_product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  lastKnownProductId!: string;

  @Column({ name: 'last_known_slug', type: 'varchar', length: 160 })
  lastKnownSlug!: string;

  @Column({ name: 'last_known_name', type: 'varchar', length: 255 })
  lastKnownName!: string;

  @Column({ name: 'last_known_option_color', type: 'varchar', length: 120, nullable: true })
  lastKnownColor!: string | null;

  @Column({ name: 'last_known_option_size', type: 'varchar', length: 120, nullable: true })
  lastKnownSize!: string | null;

  @Column({ name: 'last_known_option_memory', type: 'varchar', length: 120, nullable: true })
  lastKnownMemory!: string | null;

  @Column({ name: 'last_known_option_storage', type: 'varchar', length: 120, nullable: true })
  lastKnownStorage!: string | null;

  @Column({ name: 'last_known_image_url', type: 'varchar', length: 512, nullable: true })
  lastKnownImageUrl!: string | null;

  @Column({ type: 'tinyint', unsigned: true })
  quantity!: number;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true })
  displayOrder!: number;
}
