import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { ShoppingCartEntity } from '../../cart/entities/shopping-cart.entity';
import { CheckoutQuoteItemEntity } from './checkout-quote-item.entity';

export type CheckoutQuoteState = 'READY' | 'PLACED';

@Entity({ name: 'checkout_quotes' })
@Check('chk_checkout_quotes_state', "state IN ('READY','PLACED')")
@Check('chk_checkout_quotes_payment_method', "payment_method IN ('CASH_ON_DELIVERY','VENMO','PAYPAL','AMAZON_PAY','CARD')")
@Check('chk_checkout_quotes_currency', "currency = 'USD'")
@Index('idx_checkout_quotes_cart_revision', ['cartId', 'cartRevision'])
@Index('idx_checkout_quotes_owner_expiry', ['ownerTokenDigest', 'expiresAt'])
@Index('idx_checkout_quotes_retain_until', ['retainUntil'])
@Index('idx_checkout_quotes_customer_id', ['customerId'])
export class CheckoutQuoteEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'cart_id', type: 'char', length: 36 })
  cartId!: string;

  @ManyToOne(() => ShoppingCartEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cart_id', foreignKeyConstraintName: 'fk_checkout_quotes_carts' })
  cart!: ShoppingCartEntity;

  @Column({ name: 'cart_revision', type: 'int', unsigned: true })
  cartRevision!: number;

  @Column({ name: 'customer_id', type: 'char', length: 36, nullable: true, default: null })
  customerId!: string | null;

  @Column({ name: 'owner_token_digest', type: 'binary', length: 32 })
  ownerTokenDigest!: Buffer;

  @Column({ name: 'state', type: 'varchar', length: 16, default: 'READY' })
  state!: CheckoutQuoteState;

  @Column({ name: 'contact_email', type: 'varchar', length: 254 })
  contactEmail!: string;

  @Column({ name: 'contact_phone', type: 'varchar', length: 16 })
  contactPhone!: string;

  @Column({ name: 'billing_address', type: 'json' })
  billingAddress!: CheckoutAddressSnapshot;

  @Column({ name: 'shipping_address', type: 'json' })
  shippingAddress!: CheckoutAddressSnapshot;

  @Column({ name: 'ship_to_different_address', type: 'boolean', default: false })
  shipToDifferentAddress!: boolean;

  @Column({ name: 'payment_method', type: 'varchar', length: 32 })
  paymentMethod!: string;

  @Column({ name: 'order_notes', type: 'varchar', length: 500, nullable: true })
  orderNotes!: string | null;

  @Column({ name: 'currency', type: 'char', length: 3, default: 'USD' })
  currency!: 'USD';

  @Column({ name: 'subtotal_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  subtotalAmount!: string;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true, default: '0.0000' })
  discountAmount!: string;

  @Column({ name: 'shipping_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  shippingAmount!: string;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true, default: '0.0000' })
  taxAmount!: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  totalAmount!: string;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @Column({ name: 'retain_until', type: 'datetime', precision: 3 })
  retainUntil!: Date;

  @Column({ name: 'placed_at', type: 'datetime', precision: 3, nullable: true })
  placedAt!: Date | null;

  @OneToMany(() => CheckoutQuoteItemEntity, (item) => item.quote)
  items!: CheckoutQuoteItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}

export interface CheckoutAddressSnapshot {
  firstName: string;
  lastName: string;
  company: string | null;
  addressLine: string;
  countryCode: string;
  regionCode: string;
  cityCode: string;
  postalCode: string;
}
