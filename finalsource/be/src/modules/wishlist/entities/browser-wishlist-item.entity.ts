import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserWishlistEntity } from './browser-wishlist.entity';

export interface WishlistVariantOptions {
  color: string | null;
  size: string | null;
  memory: string | null;
  storage: string | null;
}

@Entity({ name: 'browser_wishlist_items' })
@Index('uq_browser_wishlist_items_wishlist_position', ['wishlistId', 'position'], { unique: true })
export class BrowserWishlistItemEntity {
  @PrimaryColumn('char', { name: 'wishlist_id', length: 36 })
  wishlistId!: string;

  @PrimaryColumn('char', { name: 'variant_id', length: 36 })
  variantId!: string;

  @ManyToOne(() => BrowserWishlistEntity, (wishlist) => wishlist.items, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'wishlist_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_browser_wishlist_items_browser_wishlists' })
  wishlist!: BrowserWishlistEntity;

  @Column('char', { name: 'product_id', length: 36 })
  productId!: string;

  @Column('varchar', { name: 'slug', length: 160 })
  slug!: string;

  @Column('varchar', { name: 'name', length: 255 })
  name!: string;

  @Column('json', { name: 'options' })
  options!: WishlistVariantOptions;

  @Column('varchar', { name: 'image_url', length: 2048, nullable: true })
  imageUrl!: string | null;

  @Column('int', { name: 'position', unsigned: true })
  position!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
