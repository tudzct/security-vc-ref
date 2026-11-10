import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
@Entity({ name: 'checkout_quote_items' }) @Index('uq_quote_items_quote_position', ['quoteId', 'position'], { unique: true })
export class CheckoutQuoteItemEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ name: 'quote_id', type: 'char', length: 36 }) quoteId!: string;
  @Column({ name: 'variant_id', type: 'char', length: 36 }) variantId!: string;
  @Column({ name: 'product_id', type: 'char', length: 36 }) productId!: string;
  @Column({ type: 'varchar', length: 160 }) slug!: string;
  @Column({ type: 'varchar', length: 255 }) name!: string;
  @Column({ name: 'category_name', type: 'varchar', length: 255, nullable: true }) categoryName!: string | null;
  @Column({ type: 'json' }) options!: Record<string, string | null>;
  @Column({ name: 'image_url', type: 'varchar', length: 512, nullable: true }) imageUrl!: string | null;
  @Column({ type: 'tinyint', unsigned: true }) quantity!: number;
  @Column({ type: 'tinyint', unsigned: true }) position!: number;
  @Column({ name: 'unit_price_cents', type: 'bigint', unsigned: true }) unitPriceCents!: string;
  @Column({ name: 'line_total_cents', type: 'bigint', unsigned: true }) lineTotalCents!: string;
}
