import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
@Entity({ name: 'order_items' }) @Index('uq_order_items_order_position', ['orderId', 'position'], { unique: true })
export class OrderItemEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ name: 'order_id', type: 'char', length: 36 }) orderId!: string;
  @Column({ name: 'variant_id', type: 'char', length: 36 }) variantId!: string;
  @Column({ name: 'product_id', type: 'char', length: 36 }) productId!: string;
  @Column({ type: 'varchar', length: 255 }) name!: string;
  @Column({ name: 'category_name', type: 'varchar', length: 255, nullable: true }) categoryName!: string | null;
  @Column({ type: 'json' }) options!: Record<string, string | null>;
  @Column({ name: 'image_url', type: 'varchar', length: 512, nullable: true }) imageUrl!: string | null;
  @Column({ type: 'tinyint', unsigned: true }) quantity!: number;
  @Column({ type: 'tinyint', unsigned: true }) position!: number;
  @Column({ name: 'unit_price_cents', type: 'bigint', unsigned: true }) unitPriceCents!: string;
  @Column({ name: 'line_total_cents', type: 'bigint', unsigned: true }) lineTotalCents!: string;
}
