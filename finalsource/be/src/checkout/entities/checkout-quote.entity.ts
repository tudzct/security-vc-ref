import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('checkout_quotes')
@Index('idx_checkout_quotes_origin_cart_revision', ['originCartId', 'originCartRevision'])
@Index('idx_checkout_quotes_result_available_until', ['resultAvailableUntil'])
@Index('idx_checkout_quotes_customer_id', ['customerId'])
export class CheckoutQuote {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'origin_cart_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  originCartId!: string;

  @Column({ name: 'origin_cart_revision', type: 'int', unsigned: true })
  originCartRevision!: number;

  @Column({ name: 'customer_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin', nullable: true })
  customerId!: string | null;

  @Column({ name: 'checkout_context_hash', type: 'binary', length: 32, select: false })
  checkoutContextHash!: Buffer;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @Column({ name: 'result_available_until', type: 'datetime', precision: 3 })
  resultAvailableUntil!: Date;

  @Column({ name: 'contact_email', type: 'varchar', length: 254 })
  contactEmail!: string;

  @Column({ name: 'contact_phone', type: 'varchar', length: 16 })
  contactPhone!: string;

  @Column({ name: 'order_notes', type: 'varchar', length: 500, nullable: true })
  orderNotes!: string | null;

  @Column({ name: 'billing_first_name', type: 'varchar', length: 100 })
  billingFirstName!: string;

  @Column({ name: 'billing_last_name', type: 'varchar', length: 100 })
  billingLastName!: string;

  @Column({ name: 'billing_company', type: 'varchar', length: 100, nullable: true })
  billingCompany!: string | null;

  @Column({ name: 'billing_address_line', type: 'varchar', length: 200 })
  billingAddressLine!: string;

  @Column({ name: 'billing_country_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  billingCountryCode!: string;

  @Column({ name: 'billing_region_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  billingRegionCode!: string;

  @Column({ name: 'billing_city_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  billingCityCode!: string;

  @Column({ name: 'billing_postal_code', type: 'char', length: 5, charset: 'ascii', collation: 'ascii_bin' })
  billingPostalCode!: string;

  @Column({ name: 'ship_to_different_address', type: 'boolean', unsigned: true })
  shipToDifferentAddress!: boolean;

  @Column({ name: 'shipping_first_name', type: 'varchar', length: 100, nullable: true })
  shippingFirstName!: string | null;

  @Column({ name: 'shipping_last_name', type: 'varchar', length: 100, nullable: true })
  shippingLastName!: string | null;

  @Column({ name: 'shipping_company', type: 'varchar', length: 100, nullable: true })
  shippingCompany!: string | null;

  @Column({ name: 'shipping_address_line', type: 'varchar', length: 200, nullable: true })
  shippingAddressLine!: string | null;

  @Column({ name: 'shipping_country_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin', nullable: true })
  shippingCountryCode!: string | null;

  @Column({ name: 'shipping_region_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin', nullable: true })
  shippingRegionCode!: string | null;

  @Column({ name: 'shipping_city_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin', nullable: true })
  shippingCityCode!: string | null;

  @Column({ name: 'shipping_postal_code', type: 'char', length: 5, charset: 'ascii', collation: 'ascii_bin', nullable: true })
  shippingPostalCode!: string | null;

  @Column({ name: 'payment_method', type: 'varchar', length: 32, charset: 'ascii', collation: 'ascii_bin' })
  paymentMethod!: string;

  @Column({ type: 'char', length: 3, charset: 'ascii', collation: 'ascii_bin' })
  currency!: string;

  @Column({ name: 'subtotal_amount', type: 'decimal', precision: 19, scale: 4 })
  subtotalAmount!: string;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 19, scale: 4, default: '0.0000' })
  discountAmount!: string;

  @Column({ name: 'shipping_amount', type: 'decimal', precision: 19, scale: 4 })
  shippingAmount!: string;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 19, scale: 4, default: '0.0000' })
  taxAmount!: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 19, scale: 4 })
  totalAmount!: string;
}
