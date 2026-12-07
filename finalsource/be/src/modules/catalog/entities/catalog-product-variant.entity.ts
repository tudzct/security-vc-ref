import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';

export interface CatalogVariantOptions {
  color: string | null;
  size: string | null;
  memory: string | null;
  storage: string | null;
}

export interface CatalogLabelValue {
  label: string;
  value: string;
}

@Entity({ name: 'catalog_product_variants' })
@Index('uq_catalog_product_variants_sku', ['sku'], { unique: true })
@Index('uq_catalog_product_variants_product_id', ['productId', 'id'], { unique: true })
@Index('idx_catalog_product_variants_product_published_order', ['productId', 'isPublished', 'sortOrder', 'id'])
export class CatalogProductVariantEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'product_id', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, (product) => product.variants, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_product_variants_products' })
  product!: CatalogProductEntity;

  @Column('varchar', { name: 'sku', length: 100 })
  sku!: string;

  @Column('boolean', { name: 'is_published', default: false })
  isPublished!: boolean;

  @Column('json', { name: 'options' })
  options!: CatalogVariantOptions;

  @Column('char', { name: 'color_hex', length: 7, nullable: true })
  colorHex!: string | null;

  @Column('decimal', { name: 'price', precision: 19, scale: 0, unsigned: true })
  price!: string;

  @Column('decimal', { name: 'compare_at_price', precision: 19, scale: 0, unsigned: true, nullable: true })
  compareAtPrice!: string | null;

  @Column('varchar', { name: 'availability', length: 20 })
  availability!: 'IN_STOCK' | 'OUT_OF_STOCK';

  @Column('int', { name: 'max_quantity', unsigned: true })
  maxQuantity!: number;

  @Column('int', { name: 'inventory_quantity', unsigned: true, default: 0 })
  inventoryQuantity!: number;

  @Column('json', { name: 'specifications' })
  specifications!: CatalogLabelValue[];

  @Column('varchar', { name: 'model', length: 255, nullable: true })
  model!: string | null;

  @Column('varchar', { name: 'weight', length: 100, nullable: true })
  weight!: string | null;

  @Column('int', { name: 'sort_order', unsigned: true, default: 0 })
  sortOrder!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
