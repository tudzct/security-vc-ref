import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, Unique, UpdateDateColumn } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';
import { CatalogVariantImageEntity } from './catalog-variant-image.entity';

export type VariantAvailability = 'IN_STOCK' | 'OUT_OF_STOCK';

@Entity({ name: 'catalog_product_variants' })
@Check('chk_catalog_product_variants_color_hex', "color_hex IS NULL OR color_hex REGEXP '^#[0-9A-Fa-f]{6}$'")
@Check('chk_catalog_product_variants_price_amount', 'price_amount >= 0')
@Check('chk_catalog_product_variants_compare_price', 'compare_at_price_amount IS NULL OR compare_at_price_amount > price_amount')
@Check('chk_catalog_product_variants_availability', "availability IN ('IN_STOCK','OUT_OF_STOCK')")
@Check('chk_catalog_product_variants_quantity_availability', "(availability = 'IN_STOCK' AND max_quantity BETWEEN 1 AND 99) OR (availability = 'OUT_OF_STOCK' AND max_quantity = 0)")
@Check('chk_catalog_product_variants_publication_status', "publication_status IN ('DRAFT','PUBLISHED')")
@Unique('uq_catalog_product_variants_product_option_signature', ['productId', 'optionSignature'])
@Index('idx_catalog_product_variants_product_status_order', ['productId', 'publicationStatus', 'displayOrder', 'id'])
export class CatalogProductVariantEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'product_id', type: 'char', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, (product) => product.variants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id', foreignKeyConstraintName: 'fk_catalog_product_variants_products' })
  product!: CatalogProductEntity;

  @Column({ name: 'sku', type: 'varchar', length: 100, unique: true })
  sku!: string;

  @Column({ name: 'color', type: 'varchar', length: 160, nullable: true })
  color!: string | null;

  @Column({ name: 'size', type: 'varchar', length: 160, nullable: true })
  size!: string | null;

  @Column({ name: 'memory', type: 'varchar', length: 160, nullable: true })
  memory!: string | null;

  @Column({ name: 'storage', type: 'varchar', length: 160, nullable: true })
  storage!: string | null;

  @Column({ name: 'model', type: 'varchar', length: 160, nullable: true })
  model!: string | null;

  @Column({ name: 'weight', type: 'varchar', length: 160, nullable: true })
  weight!: string | null;

  @Column({ name: 'option_signature', type: 'char', length: 64 })
  optionSignature!: string;

  @Column({ name: 'color_hex', type: 'char', length: 7, nullable: true })
  colorHex!: string | null;

  @Column({ name: 'price_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  priceAmount!: string;

  @Column({ name: 'compare_at_price_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true, nullable: true })
  compareAtPriceAmount!: string | null;

  @Column({ name: 'availability', type: 'varchar', length: 16, default: 'OUT_OF_STOCK' })
  availability!: VariantAvailability;

  @Column({ name: 'max_quantity', type: 'tinyint', unsigned: true, default: 0 })
  maxQuantity!: number;

  @Column({ name: 'specifications', type: 'json' })
  specifications!: unknown;

  @Column({ name: 'publication_status', type: 'varchar', length: 16, default: 'DRAFT' })
  publicationStatus!: PublicationStatus;

  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 })
  displayOrder!: number;

  @OneToMany(() => CatalogVariantImageEntity, (image) => image.variant)
  images!: CatalogVariantImageEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}

type PublicationStatus = 'DRAFT' | 'PUBLISHED';
