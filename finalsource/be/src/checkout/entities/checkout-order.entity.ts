import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('checkout_orders')
@Index('uq_checkout_orders_quote_id', ['quoteId'], { unique: true })
@Index('uq_checkout_orders_origin_cart_revision', ['originCartId', 'originCartRevision'], { unique: true })
@Index('uq_checkout_orders_order_number', ['orderNumber'], { unique: true })
@Index('idx_checkout_orders_customer_placed_id', ['customerId', 'placedAt', 'id'])
export class CheckoutOrder {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'quote_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  quoteId!: string;

  @Column({ name: 'origin_cart_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  originCartId!: string;

  @Column({ name: 'origin_cart_revision', type: 'int', unsigned: true })
  originCartRevision!: number;

  @Column({ name: 'customer_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin', nullable: true })
  customerId!: string | null;

  @Column({ name: 'order_number', type: 'varchar', length: 32, charset: 'ascii', collation: 'ascii_bin' })
  orderNumber!: string;

  @Column({ type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin' })
  status!: string;

  @Column({ name: 'payment_method', type: 'varchar', length: 32, charset: 'ascii', collation: 'ascii_bin' })
  paymentMethod!: string;

  @Column({ name: 'payment_status', type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin' })
  paymentStatus!: string;

  @Column({ type: 'char', length: 3, charset: 'ascii', collation: 'ascii_bin' })
  currency!: string;

  @Column({ name: 'subtotal_amount', type: 'decimal', precision: 19, scale: 4 })
  subtotalAmount!: string;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 19, scale: 4 })
  discountAmount!: string;

  @Column({ name: 'shipping_amount', type: 'decimal', precision: 19, scale: 4 })
  shippingAmount!: string;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 19, scale: 4 })
  taxAmount!: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 19, scale: 4 })
  totalAmount!: string;

  @CreateDateColumn({ name: 'placed_at', type: 'datetime', precision: 3 })
  placedAt!: Date;

  @Column({ name: 'contact_email', type: 'varchar', length: 254 })
  contactEmail!: string;

  @Column({ name: 'contact_phone', type: 'varchar', length: 16 })
  contactPhone!: string;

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

  @Column({ name: 'shipping_first_name', type: 'varchar', length: 100 })
  shippingFirstName!: string;

  @Column({ name: 'shipping_last_name', type: 'varchar', length: 100 })
  shippingLastName!: string;

  @Column({ name: 'shipping_company', type: 'varchar', length: 100, nullable: true })
  shippingCompany!: string | null;

  @Column({ name: 'shipping_address_line', type: 'varchar', length: 200 })
  shippingAddressLine!: string;

  @Column({ name: 'shipping_country_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  shippingCountryCode!: string;

  @Column({ name: 'shipping_region_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  shippingRegionCode!: string;

  @Column({ name: 'shipping_city_code', type: 'varchar', length: 40, charset: 'ascii', collation: 'ascii_bin' })
  shippingCityCode!: string;

  @Column({ name: 'shipping_postal_code', type: 'char', length: 5, charset: 'ascii', collation: 'ascii_bin' })
  shippingPostalCode!: string;

  @Column({ name: 'order_notes', type: 'varchar', length: 500, nullable: true })
  orderNotes!: string | null;
}
