import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

export interface CheckoutOptionsSnapshot {
  color: string | null;
  size: string | null;
  memory: string | null;
  storage: string | null;
}

@Entity('checkout_quote_items')
@Index('uq_checkout_quote_items_quote_order', ['quoteId', 'displayOrder'], { unique: true })
export class CheckoutQuoteItem {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'quote_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  quoteId!: string;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true })
  displayOrder!: number;

  @Column({ name: 'product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  productId!: string;

  @Column({ name: 'variant_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  variantId!: string;

  @Column({ name: 'product_name', type: 'varchar', length: 200 })
  productName!: string;

  @Column({ name: 'options_snapshot', type: 'json' })
  optionsSnapshot!: CheckoutOptionsSnapshot;

  @Column({ name: 'image_url', type: 'varchar', length: 512, nullable: true })
  imageUrl!: string | null;

  @Column({ type: 'tinyint', unsigned: true })
  quantity!: number;

  @Column({ name: 'unit_price_amount', type: 'decimal', precision: 19, scale: 4 })
  unitPriceAmount!: string;

  @Column({ name: 'line_total_amount', type: 'decimal', precision: 19, scale: 4 })
  lineTotalAmount!: string;
}
