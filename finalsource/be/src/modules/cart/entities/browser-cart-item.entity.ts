import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { ProductVariantEntity } from '../../catalog/entities/product-variant.entity';
import { BrowserCartEntity } from './browser-cart.entity';

@Entity({ name: 'browser_cart_items' })
@Index('uq_browser_cart_items_cart_variant', ['cartId', 'variantId'], { unique: true })
@Index('uq_browser_cart_items_cart_position', ['cartId', 'position'], { unique: true })
@Index('idx_browser_cart_items_variant_id', ['variantId'])
export class BrowserCartItemEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'cart_id', type: 'char', length: 36 }) cartId!: string;
  @Column({ name: 'variant_id', type: 'char', length: 36 }) variantId!: string;
  @Column({ name: 'quantity', type: 'tinyint', unsigned: true }) quantity!: number;
  @Column({ name: 'position', type: 'tinyint', unsigned: true }) position!: number;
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
  @ManyToOne(() => BrowserCartEntity, (cart) => cart.items, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'cart_id' }) cart!: BrowserCartEntity;
  @ManyToOne(() => ProductVariantEntity, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'variant_id' }) variant!: ProductVariantEntity;
}
