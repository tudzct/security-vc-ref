import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from 'typeorm';
import { WishlistEntity } from './wishlist.entity';

@Entity({ name: 'wishlist_items' })
@Unique('uq_wishlist_items_wishlist_variant', ['wishlistId', 'variantId'])
@Index('idx_wishlist_items_wishlist_order', ['wishlistId', 'id'])
export class WishlistItemEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'wishlist_id', type: 'char', length: 36 })
  wishlistId!: string;

  @ManyToOne(() => WishlistEntity, (wishlist) => wishlist.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'wishlist_id', foreignKeyConstraintName: 'fk_wishlist_items_wishlists' })
  wishlist!: WishlistEntity;

  @Column({ name: 'variant_id', type: 'char', length: 36 })
  variantId!: string;

  @Column({ name: 'product_id', type: 'char', length: 36 })
  productId!: string;

  @Column({ name: 'slug', type: 'varchar', length: 191 })
  slug!: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name!: string;

  @Column({ name: 'color', type: 'varchar', length: 160, nullable: true })
  color!: string | null;

  @Column({ name: 'size', type: 'varchar', length: 160, nullable: true })
  size!: string | null;

  @Column({ name: 'memory', type: 'varchar', length: 160, nullable: true })
  memory!: string | null;

  @Column({ name: 'storage', type: 'varchar', length: 160, nullable: true })
  storage!: string | null;

  @Column({ name: 'image_url', type: 'varchar', length: 2048, nullable: true })
  imageUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
