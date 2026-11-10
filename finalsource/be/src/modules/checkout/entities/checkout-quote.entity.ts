import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'checkout_quotes' })
@Index('idx_checkout_quotes_browser_retain', ['browserContextHash', 'retainUntil'])
@Index('idx_checkout_quotes_account_id', ['accountId'])
export class CheckoutQuoteEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ name: 'browser_context_hash', type: 'char', length: 64, select: false }) browserContextHash!: string;
  @Column({ name: 'cart_id', type: 'char', length: 36, nullable: true }) cartId!: string | null;
  @Column({ name: 'account_id', type: 'char', length: 36, nullable: true }) accountId!: string | null;
  @Column({ name: 'cart_revision', type: 'bigint', unsigned: true }) cartRevision!: string;
  @Column({ type: 'varchar', length: 16 }) status!: 'READY' | 'PLACED';
  @Column({ type: 'json' }) contact!: { email: string; phone: string };
  @Column({ name: 'billing_address', type: 'json' }) billingAddress!: Record<string, string | null>;
  @Column({ name: 'shipping_address', type: 'json' }) shippingAddress!: Record<string, string | null>;
  @Column({ name: 'order_notes', type: 'varchar', length: 500, nullable: true }) orderNotes!: string | null;
  @Column({ name: 'payment_method', type: 'varchar', length: 32 }) paymentMethod!: string;
  @Column({ type: 'char', length: 3 }) currency!: 'USD';
  @Column({ name: 'subtotal_cents', type: 'bigint', unsigned: true }) subtotalCents!: string;
  @Column({ name: 'shipping_cents', type: 'bigint', unsigned: true }) shippingCents!: string;
  @Column({ name: 'discount_cents', type: 'bigint', unsigned: true }) discountCents!: string;
  @Column({ name: 'tax_cents', type: 'bigint', unsigned: true }) taxCents!: string;
  @Column({ name: 'total_cents', type: 'bigint', unsigned: true }) totalCents!: string;
  @Column({ name: 'pricing_policy_version', type: 'varchar', length: 32 }) pricingPolicyVersion!: string;
  @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @Column({ name: 'retain_until', type: 'datetime', precision: 3 }) retainUntil!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
