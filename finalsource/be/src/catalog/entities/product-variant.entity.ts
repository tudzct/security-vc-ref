import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

export type VariantPublicationStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';

@Entity('product_variants')
@Index('uq_product_variants_product_sku', ['productId', 'sku'], { unique: true })
@Index('uq_product_variants_id_product', ['id', 'productId'], { unique: true })
@Index('idx_product_variants_product_status_order', ['productId', 'publicationStatus', 'displayOrder', 'id'])
@Index('idx_product_variants_product_options', ['productId', 'optionColor', 'optionSize', 'optionMemory', 'optionStorage'])
export class ProductVariant {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  productId!: string;

  @Column({ type: 'varchar', length: 100, collation: 'utf8mb4_0900_ai_ci' })
  sku!: string;

  @Column({ name: 'option_color', type: 'varchar', length: 120, nullable: true, collation: 'utf8mb4_0900_ai_ci' })
  optionColor!: string | null;

  @Column({ name: 'option_size', type: 'varchar', length: 120, nullable: true, collation: 'utf8mb4_0900_ai_ci' })
  optionSize!: string | null;

  @Column({ name: 'option_memory', type: 'varchar', length: 120, nullable: true, collation: 'utf8mb4_0900_ai_ci' })
  optionMemory!: string | null;

  @Column({ name: 'option_storage', type: 'varchar', length: 120, nullable: true, collation: 'utf8mb4_0900_ai_ci' })
  optionStorage!: string | null;

  @Column({ name: 'color_hex', type: 'char', length: 7, nullable: true, charset: 'ascii', collation: 'ascii_bin' })
  colorHex!: string | null;

  @Column({ name: 'price_cents', type: 'bigint', unsigned: true })
  priceCents!: string;

  @Column({ name: 'compare_at_price_cents', type: 'bigint', unsigned: true, nullable: true })
  compareAtPriceCents!: string | null;

  @Column({ name: 'available_quantity', type: 'int', unsigned: true, default: 0 })
  availableQuantity!: number;

  @Column({ name: 'publication_status', type: 'varchar', length: 16, collation: 'ascii_bin' })
  publicationStatus!: VariantPublicationStatus;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true, default: 0 })
  displayOrder!: number;
}
