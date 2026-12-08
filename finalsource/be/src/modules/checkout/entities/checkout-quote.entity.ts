import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CustomerEntity } from '../../auth/entities/customer.entity';
import { CheckoutQuoteItemEntity } from './checkout-quote-item.entity';
import { OrderEntity } from './order.entity';

export interface CheckoutContactSnapshot { email: string; phone: string }
export interface CheckoutAddressSnapshot {
  firstName: string; lastName: string; company: string | null; addressLine: string;
  countryCode: string; regionCode: string; cityCode: string; postalCode: string;
}

@Entity({ name: 'checkout_quotes' })
@Index('idx_checkout_quotes_context_created', ['browserContextTokenHash', 'createdAt'])
@Index('idx_checkout_quotes_expires_at', ['expiresAt'])
export class CheckoutQuoteEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'account_id', length: 36, nullable: true })
  accountId!: string | null;

  @ManyToOne(() => CustomerEntity, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_checkout_quotes_customers' })
  account!: CustomerEntity | null;

  @Column('char', { name: 'browser_context_token_hash', length: 64 })
  browserContextTokenHash!: string;

  @Column('char', { name: 'cart_id_snapshot', length: 36 })
  cartIdSnapshot!: string;

  @Column('int', { name: 'cart_revision', unsigned: true })
  cartRevision!: number;

  @Column('json', { name: 'contact_snapshot' })
  contactSnapshot!: CheckoutContactSnapshot;

  @Column('json', { name: 'billing_address_snapshot' })
  billingAddressSnapshot!: CheckoutAddressSnapshot;

  @Column('json', { name: 'shipping_address_snapshot', nullable: true })
  shippingAddressSnapshot!: CheckoutAddressSnapshot | null;

  @Column('varchar', { name: 'payment_method', length: 32 })
  paymentMethod!: 'CASH_ON_DELIVERY';

  @Column('varchar', { name: 'order_notes', length: 500, nullable: true })
  orderNotes!: string | null;

  @Column('char', { name: 'currency', length: 3, default: 'USD' })
  currency!: 'USD';

  @Column('decimal', { name: 'subtotal_cents', precision: 19, scale: 4, unsigned: true })
  subtotalCents!: string;

  @Column('decimal', { name: 'discount_cents', precision: 19, scale: 4, unsigned: true })
  discountCents!: string;

  @Column('decimal', { name: 'shipping_cents', precision: 19, scale: 4, unsigned: true })
  shippingCents!: string;

  @Column('decimal', { name: 'tax_cents', precision: 19, scale: 4, unsigned: true })
  taxCents!: string;

  @Column('decimal', { name: 'total_cents', precision: 19, scale: 4, unsigned: true })
  totalCents!: string;

  @OneToMany(() => CheckoutQuoteItemEntity, (item) => item.quote)
  items!: CheckoutQuoteItemEntity[];

  @OneToOne(() => OrderEntity, (order) => order.quote)
  order!: OrderEntity | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @Column('datetime', { name: 'expires_at', precision: 3 })
  expiresAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
