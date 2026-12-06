import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserCartEntity } from './browser-cart.entity';

export interface CartVariantOptions {
  color: string | null;
  size: string | null;
  memory: string | null;
  storage: string | null;
}

@Entity({ name: 'browser_cart_items' })
@Index('idx_browser_cart_items_cart_position', ['cartId', 'position'])
export class BrowserCartItemEntity {
  @PrimaryColumn('char', { name: 'cart_id', length: 36 })
  cartId!: string;

  @PrimaryColumn('char', { name: 'variant_id', length: 36 })
  variantId!: string;

  @ManyToOne(() => BrowserCartEntity, (cart) => cart.items, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_browser_cart_items_browser_carts' })
  cart!: BrowserCartEntity;

  @Column('char', { name: 'product_id', length: 36 })
  productId!: string;

  @Column('varchar', { name: 'slug', length: 160 })
  slug!: string;

  @Column('varchar', { name: 'name', length: 255 })
  name!: string;

  @Column('json', { name: 'options' })
  options!: CartVariantOptions;

  @Column('varchar', { name: 'image_url', length: 2048, nullable: true })
  imageUrl!: string | null;

  @Column('tinyint', { name: 'quantity', unsigned: true })
  quantity!: number;

  @Column('int', { name: 'position', unsigned: true })
  position!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
