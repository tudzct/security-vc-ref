import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import type { CartVariantOptions } from '../../cart/entities/browser-cart-item.entity';

@Entity({ name: 'order_items' })
@Index('uq_order_items_order_position', ['orderId', 'position'], { unique: true })
export class OrderItemEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'order_id', length: 36 })
  orderId!: string;

  @ManyToOne(() => OrderEntity, (order) => order.items, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_order_items_orders' })
  order!: OrderEntity;

  @Column('int', { name: 'position', unsigned: true })
  position!: number;

  @Column('char', { name: 'product_id_snapshot', length: 36 })
  productIdSnapshot!: string;

  @Column('char', { name: 'variant_id_snapshot', length: 36 })
  variantIdSnapshot!: string;

  @Column('varchar', { name: 'name_snapshot', length: 255 })
  nameSnapshot!: string;

  @Column('varchar', { name: 'category_name_snapshot', length: 120, nullable: true })
  categoryNameSnapshot!: string | null;

  @Column('json', { name: 'options_snapshot' })
  optionsSnapshot!: CartVariantOptions;

  @Column('varchar', { name: 'image_url_snapshot', length: 2048, nullable: true })
  imageUrlSnapshot!: string | null;

  @Column('tinyint', { name: 'quantity', unsigned: true })
  quantity!: number;

  @Column('decimal', { name: 'unit_price_cents', precision: 19, scale: 4, unsigned: true })
  unitPriceCents!: string;

  @Column('decimal', { name: 'line_total_cents', precision: 19, scale: 4, unsigned: true })
  lineTotalCents!: string;
}
