import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn, Unique, UpdateDateColumn } from 'typeorm';
import { ShoppingCartEntity } from './shopping-cart.entity';

@Entity({ name: 'shopping_cart_items' })
@Check('chk_shopping_cart_items_quantity', 'quantity BETWEEN 1 AND 99')
@Unique('uq_shopping_cart_items_cart_position', ['cartId', 'position'])
export class ShoppingCartItemEntity {
  @PrimaryColumn({ name: 'cart_id', type: 'char', length: 36 })
  cartId!: string;

  @ManyToOne(() => ShoppingCartEntity, (cart) => cart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id', foreignKeyConstraintName: 'fk_shopping_cart_items_carts' })
  cart!: ShoppingCartEntity;

  @PrimaryColumn({ name: 'variant_id', type: 'char', length: 36 })
  variantId!: string;

  @Column({ name: 'position', type: 'tinyint', unsigned: true })
  position!: number;

  @Column({ name: 'quantity', type: 'tinyint', unsigned: true })
  quantity!: number;

  @Column({ name: 'last_known_product_id', type: 'char', length: 36 })
  lastKnownProductId!: string;

  @Column({ name: 'last_known_slug', type: 'varchar', length: 191 })
  lastKnownSlug!: string;

  @Column({ name: 'last_known_name', type: 'varchar', length: 255 })
  lastKnownName!: string;

  @Column({ name: 'last_known_color', type: 'varchar', length: 160, nullable: true })
  lastKnownColor!: string | null;

  @Column({ name: 'last_known_size', type: 'varchar', length: 160, nullable: true })
  lastKnownSize!: string | null;

  @Column({ name: 'last_known_memory', type: 'varchar', length: 160, nullable: true })
  lastKnownMemory!: string | null;

  @Column({ name: 'last_known_storage', type: 'varchar', length: 160, nullable: true })
  lastKnownStorage!: string | null;

  @Column({ name: 'last_known_image_url', type: 'varchar', length: 2048, nullable: true })
  lastKnownImageUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
