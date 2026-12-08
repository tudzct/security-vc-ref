import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CheckoutQuoteEntity, type CheckoutAddressSnapshot, type CheckoutContactSnapshot } from './checkout-quote.entity';
import { OrderItemEntity } from './order-item.entity';
import { OrderFulfillmentEntity } from './order-fulfillment.entity';
import { CustomerEntity } from '../../auth/entities/customer.entity';

@Entity({ name: 'orders' })
@Index('uq_orders_quote_id', ['quoteId'], { unique: true })
@Index('uq_orders_order_number', ['orderNumber'], { unique: true })
@Index('uq_orders_cart_id_revision', ['cartIdSnapshot', 'cartRevision'], { unique: true })
@Index('idx_orders_context_created', ['browserContextTokenHash', 'createdAt'])
@Index('idx_orders_account_placed_id', ['accountId', 'placedAt', 'id'])
export class OrderEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'account_id', length: 36, nullable: true })
  accountId!: string | null;

  @ManyToOne(() => CustomerEntity, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_orders_customers' })
  account!: CustomerEntity | null;

  @Column('char', { name: 'quote_id', length: 36 })
  quoteId!: string;

  @OneToOne(() => CheckoutQuoteEntity, (quote) => quote.order, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'quote_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_orders_checkout_quotes' })
  quote!: CheckoutQuoteEntity;

  @Column('char', { name: 'browser_context_token_hash', length: 64 })
  browserContextTokenHash!: string;

  @Column('char', { name: 'cart_id_snapshot', length: 36 })
  cartIdSnapshot!: string;

  @Column('int', { name: 'cart_revision', unsigned: true })
  cartRevision!: number;

  @Column('varchar', { name: 'order_number', length: 32 })
  orderNumber!: string;

  @Column('varchar', { name: 'status', length: 16, default: 'PLACED' })
  status!: 'PLACED';

  @Column('varchar', { name: 'payment_method', length: 32, default: 'CASH_ON_DELIVERY' })
  paymentMethod!: 'CASH_ON_DELIVERY';

  @Column('varchar', { name: 'payment_status', length: 16, default: 'UNPAID' })
  paymentStatus!: 'UNPAID';

  @Column('char', { name: 'currency', length: 3, default: 'USD' })
  currency!: 'USD';

  @Column('decimal', { name: 'total_cents', precision: 19, scale: 4, unsigned: true })
  totalCents!: string;

  @Column('json', { name: 'contact_snapshot' })
  contactSnapshot!: CheckoutContactSnapshot;

  @Column('json', { name: 'billing_address_snapshot' })
  billingAddressSnapshot!: CheckoutAddressSnapshot;

  @Column('json', { name: 'shipping_address_snapshot' })
  shippingAddressSnapshot!: CheckoutAddressSnapshot;

  @Column('varchar', { name: 'order_notes', length: 500, nullable: true })
  orderNotes!: string | null;

  @OneToMany(() => OrderItemEntity, (item) => item.order)
  items!: OrderItemEntity[];

  @OneToOne(() => OrderFulfillmentEntity, (fulfillment) => fulfillment.order)
  fulfillment!: OrderFulfillmentEntity | null;

  @Column('datetime', { name: 'placed_at', precision: 3 })
  placedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
