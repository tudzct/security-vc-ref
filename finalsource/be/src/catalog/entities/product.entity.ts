import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type PublicationStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';

@Entity('products')
@Index('uq_products_slug', ['slug'], { unique: true })
@Index('uq_products_sku', ['sku'], { unique: true })
@Index('idx_products_status_popularity_id', ['publicationStatus', 'popularityScore', 'id'])
@Index('idx_products_category_status', ['categoryId', 'publicationStatus'])
@Index('idx_products_brand_status', ['brandId', 'publicationStatus'])
@Index('idx_products_price', ['priceCents'])
@Index('idx_products_published_at', ['publishedAt'])
@Index('idx_products_status_rating', ['publicationStatus', 'ratingSum', 'reviewCount'])
export class Product {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ type: 'varchar', length: 160, collation: 'utf8mb4_0900_ai_ci' })
  slug!: string;

  @Column({ type: 'varchar', length: 200, collation: 'utf8mb4_0900_ai_ci' })
  name!: string;

  @Column({ name: 'comparison_seller_name', type: 'varchar', length: 160, nullable: true, collation: 'utf8mb4_0900_ai_ci' })
  comparisonSellerName!: string | null;

  @Column({ type: 'varchar', length: 100, collation: 'utf8mb4_0900_ai_ci' })
  sku!: string;

  @Column({ name: 'image_url', type: 'varchar', length: 512 })
  imageUrl!: string;

  @Column({ name: 'default_variant_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  defaultVariantId!: string;

  @Column({ type: 'char', length: 3, charset: 'ascii', collation: 'ascii_bin', default: 'USD' })
  currency!: string;

  @Column({ name: 'price_cents', type: 'bigint', unsigned: true })
  priceCents!: string;

  @Column({ name: 'compare_at_price_cents', type: 'bigint', unsigned: true, nullable: true })
  compareAtPriceCents!: string | null;

  @Column({ name: 'rating_sum', type: 'bigint', unsigned: true, default: 0 })
  ratingSum!: string;

  @Column({ name: 'review_count', type: 'int', unsigned: true, default: 0 })
  reviewCount!: number;

  @Column({ type: 'varchar', length: 64, nullable: true })
  badge!: string | null;

  @Column({ name: 'publication_status', type: 'varchar', length: 16, collation: 'ascii_bin' })
  publicationStatus!: PublicationStatus;

  @Column({ name: 'published_at', type: 'datetime', precision: 3, nullable: true })
  publishedAt!: Date | null;

  @Column({ name: 'popularity_score', type: 'int', unsigned: true, default: 0 })
  popularityScore!: number;

  @Column({ name: 'category_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  categoryId!: string;

  @Column({ name: 'brand_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  brandId!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
