import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CheckoutQuoteEntity } from './checkout-quote.entity';
import type { CartVariantOptions } from '../../cart/entities/browser-cart-item.entity';

@Entity({ name: 'checkout_quote_items' })
export class CheckoutQuoteItemEntity {
  @PrimaryColumn('char', { name: 'quote_id', length: 36 })
  quoteId!: string;

  @PrimaryColumn('int', { name: 'position', unsigned: true })
  position!: number;

  @ManyToOne(() => CheckoutQuoteEntity, (quote) => quote.items, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'quote_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_checkout_quote_items_checkout_quotes' })
  quote!: CheckoutQuoteEntity;

  @Column('char', { name: 'product_id_snapshot', length: 36 })
  productIdSnapshot!: string;

  @Column('char', { name: 'variant_id_snapshot', length: 36 })
  variantIdSnapshot!: string;

  @Column('varchar', { name: 'name_snapshot', length: 255 })
  nameSnapshot!: string;

  @Column('varchar', { name: 'category_name_snapshot', length: 120, nullable: true })
  categoryNameSnapshot!: string | null;

  @Column('json', { name: 'options_snapshot' })
  optionsSnapshot!: CartVariantOptions;

  @Column('varchar', { name: 'image_url_snapshot', length: 2048, nullable: true })
  imageUrlSnapshot!: string | null;

  @Column('tinyint', { name: 'quantity', unsigned: true })
  quantity!: number;

  @Column('decimal', { name: 'unit_price_cents', precision: 19, scale: 4, unsigned: true })
  unitPriceCents!: string;

  @Column('decimal', { name: 'line_total_cents', precision: 19, scale: 4, unsigned: true })
  lineTotalCents!: string;
}
