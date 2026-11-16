import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, OneToMany, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CheckoutQuoteEntity, type CheckoutAddressSnapshot } from './checkout-quote.entity';
import { OrderItemEntity } from './order-item.entity';

@Entity({ name: 'orders' })
@Check('chk_orders_status', "status = 'PLACED'")
@Check('chk_orders_payment_method', "payment_method = 'CASH_ON_DELIVERY'")
@Check('chk_orders_payment_status', "payment_status = 'UNPAID'")
@Index('idx_orders_cart_id', ['cartId'])
@Index('idx_orders_customer_placed_at_id', ['customerId', 'placedAt', 'id'])
export class OrderEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'order_number', type: 'varchar', length: 100, unique: true })
  orderNumber!: string;

  @Column({ name: 'quote_id', type: 'char', length: 36, unique: true })
  quoteId!: string;

  @OneToOne(() => CheckoutQuoteEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'quote_id', foreignKeyConstraintName: 'fk_orders_quotes' })
  quote!: CheckoutQuoteEntity;

  @Column({ name: 'cart_id', type: 'char', length: 36 })
  cartId!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36, nullable: true, default: null })
  customerId!: string | null;

  @Column({ name: 'status', type: 'varchar', length: 16, default: 'PLACED' })
  status!: 'PLACED';

  @Column({ name: 'payment_method', type: 'varchar', length: 32, default: 'CASH_ON_DELIVERY' })
  paymentMethod!: 'CASH_ON_DELIVERY';

  @Column({ name: 'payment_status', type: 'varchar', length: 16, default: 'UNPAID' })
  paymentStatus!: 'UNPAID';

  @Column({ name: 'contact_email', type: 'varchar', length: 254 })
  contactEmail!: string;

  @Column({ name: 'contact_phone', type: 'varchar', length: 16 })
  contactPhone!: string;

  @Column({ name: 'billing_address', type: 'json' })
  billingAddress!: CheckoutAddressSnapshot;

  @Column({ name: 'shipping_address', type: 'json' })
  shippingAddress!: CheckoutAddressSnapshot;

  @Column({ name: 'order_notes', type: 'varchar', length: 500, nullable: true })
  orderNotes!: string | null;

  @Column({ name: 'currency', type: 'char', length: 3, default: 'USD' })
  currency!: 'USD';

  @Column({ name: 'subtotal_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  subtotalAmount!: string;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  discountAmount!: string;

  @Column({ name: 'shipping_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  shippingAmount!: string;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  taxAmount!: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  totalAmount!: string;

  @Column({ name: 'placed_at', type: 'datetime', precision: 3 })
  placedAt!: Date;

  @OneToMany(() => OrderItemEntity, (item) => item.order)
  items!: OrderItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
