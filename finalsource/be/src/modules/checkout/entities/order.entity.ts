import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';
@Entity({ name: 'orders' })
@Index('uq_orders_number', ['orderNumber'], { unique: true }) @Index('uq_orders_quote', ['quoteId'], { unique: true }) @Index('uq_orders_cart_revision', ['sourceCartId', 'sourceCartRevision'], { unique: true })
export class OrderEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ name: 'order_number', type: 'varchar', length: 32 }) orderNumber!: string;
  @Column({ name: 'quote_id', type: 'char', length: 36 }) quoteId!: string;
  @Column({ name: 'source_cart_id', type: 'char', length: 36 }) sourceCartId!: string;
  @Column({ name: 'source_cart_revision', type: 'bigint', unsigned: true }) sourceCartRevision!: string;
  @Column({ type: 'varchar', length: 16 }) status!: 'PLACED';
  @Column({ name: 'payment_method', type: 'varchar', length: 32 }) paymentMethod!: 'CASH_ON_DELIVERY';
  @Column({ name: 'payment_status', type: 'varchar', length: 16 }) paymentStatus!: 'UNPAID';
  @Column({ type: 'char', length: 3 }) currency!: 'USD';
  @Column({ name: 'total_cents', type: 'bigint', unsigned: true }) totalCents!: string;
  @Column({ type: 'json' }) contact!: Record<string, string>;
  @Column({ name: 'delivery_address', type: 'json' }) deliveryAddress!: Record<string, string | null>;
  @Column({ name: 'order_notes', type: 'varchar', length: 500, nullable: true }) orderNotes!: string | null;
  @CreateDateColumn({ name: 'placed_at', type: 'datetime', precision: 3 }) placedAt!: Date;
}
