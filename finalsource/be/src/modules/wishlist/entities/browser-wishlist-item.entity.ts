import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserWishlistEntity } from './browser-wishlist.entity';

@Entity({ name: 'browser_wishlist_items' })
@Index('uq_browser_wishlist_items_wishlist_variant', ['wishlistId', 'variantId'], { unique: true })
@Index('idx_browser_wishlist_items_wishlist_created_id', ['wishlistId', 'createdAt', 'id'])
@Index('idx_browser_wishlist_items_variant_id', ['variantId'])
export class BrowserWishlistItemEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'wishlist_id', type: 'char', length: 36 }) wishlistId!: string;
  @Column({ name: 'variant_id', type: 'char', length: 36 }) variantId!: string;
  @Column({ name: 'last_known_product_id', type: 'char', length: 36 }) lastKnownProductId!: string;
  @Column({ name: 'last_known_slug', type: 'varchar', length: 160 }) lastKnownSlug!: string;
  @Column({ name: 'last_known_name', type: 'varchar', length: 255 }) lastKnownName!: string;
  @Column({ name: 'last_known_color', type: 'varchar', length: 100, nullable: true }) lastKnownColor!: string | null;
  @Column({ name: 'last_known_size', type: 'varchar', length: 100, nullable: true }) lastKnownSize!: string | null;
  @Column({ name: 'last_known_memory', type: 'varchar', length: 100, nullable: true }) lastKnownMemory!: string | null;
  @Column({ name: 'last_known_storage', type: 'varchar', length: 100, nullable: true }) lastKnownStorage!: string | null;
  @Column({ name: 'last_known_image_url', type: 'varchar', length: 512, nullable: true }) lastKnownImageUrl!: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @ManyToOne(() => BrowserWishlistEntity, (wishlist) => wishlist.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'wishlist_id' }) wishlist!: BrowserWishlistEntity;
}
