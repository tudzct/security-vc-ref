import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { OrderEntity } from './order.entity';

@Entity({ name: 'order_items' })
@Check('chk_order_items_quantity', 'quantity BETWEEN 1 AND 99')
export class OrderItemEntity {
  @PrimaryColumn({ name: 'order_id', type: 'char', length: 36 })
  orderId!: string;

  @ManyToOne(() => OrderEntity, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id', foreignKeyConstraintName: 'fk_order_items_orders' })
  order!: OrderEntity;

  @PrimaryColumn({ name: 'position', type: 'tinyint', unsigned: true })
  position!: number;

  @Column({ name: 'product_id', type: 'char', length: 36 })
  productId!: string;

  @Column({ name: 'variant_id', type: 'char', length: 36 })
  variantId!: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name!: string;

  @Column({ name: 'category_name', type: 'varchar', length: 160, nullable: true, default: null })
  categoryName!: string | null;

  @Column({ name: 'options', type: 'json' })
  options!: { color: string | null; size: string | null; memory: string | null; storage: string | null };

  @Column({ name: 'image_url', type: 'varchar', length: 2048, nullable: true })
  imageUrl!: string | null;

  @Column({ name: 'quantity', type: 'tinyint', unsigned: true })
  quantity!: number;

  @Column({ name: 'unit_price_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  unitPriceAmount!: string;

  @Column({ name: 'line_total_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  lineTotalAmount!: string;
}
