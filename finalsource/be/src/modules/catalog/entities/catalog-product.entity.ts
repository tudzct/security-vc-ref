import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CatalogBrandEntity } from './catalog-brand.entity';
import { CatalogCategoryEntity } from './catalog-category.entity';
import { CatalogProductTagEntity } from './catalog-product-tag.entity';
import { CatalogProductVariantEntity } from './catalog-product-variant.entity';
import { CatalogProductImageEntity } from './catalog-product-image.entity';
import { CatalogProductRecommendationEntity } from './catalog-product-recommendation.entity';

@Entity({ name: 'catalog_products' })
@Index('uq_catalog_products_slug', ['slug'], { unique: true })
@Index('uq_catalog_products_sku', ['sku'], { unique: true })
@Index('idx_catalog_products_name', ['name'])
@Index('idx_catalog_products_sku', ['sku'])
@Index('idx_catalog_products_category_id', ['categoryId'])
@Index('idx_catalog_products_brand_id', ['brandId'])
@Index('idx_catalog_products_is_published_popularity_id', ['isPublished', 'popularityScore', 'id'])
@Index('idx_catalog_products_is_published_price_id', ['isPublished', 'price', 'id'])
@Index('idx_catalog_products_is_published_published_at_id', ['isPublished', 'publishedAt', 'id'])
@Index('idx_catalog_products_is_published_rating_average_id', ['isPublished', 'ratingAverage', 'id'])
export class CatalogProductEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('varchar', { name: 'slug', length: 160 })
  slug!: string;

  @Column('varchar', { name: 'name', length: 255 })
  name!: string;

  @Column('varchar', { name: 'sku', length: 100 })
  sku!: string;

  @Column('varchar', { name: 'image_url', length: 2048 })
  imageUrl!: string;

  @Column('varchar', { name: 'seller_name', length: 255, nullable: true })
  sellerName!: string | null;

  @Column('json', { name: 'description' })
  description!: string[];

  @Column('json', { name: 'features' })
  features!: string[];

  @Column('json', { name: 'shipping_information' })
  shippingInformation!: Array<{ label: string; value: string }>;

  @Column('json', { name: 'additional_information' })
  additionalInformation!: Array<{ label: string; value: string }>;

  @Column('char', { name: 'default_variant_id', length: 36 })
  defaultVariantId!: string;

  @Column('decimal', { name: 'price', precision: 19, scale: 0, unsigned: true })
  price!: string;

  @Column('decimal', { name: 'compare_at_price', precision: 19, scale: 0, unsigned: true, nullable: true })
  compareAtPrice!: string | null;

  @Column('char', { name: 'category_id', length: 36 })
  categoryId!: string;

  @ManyToOne(() => CatalogCategoryEntity, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_products_categories' })
  category!: CatalogCategoryEntity;

  @Column('char', { name: 'brand_id', length: 36 })
  brandId!: string;

  @ManyToOne(() => CatalogBrandEntity, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'brand_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_products_brands' })
  brand!: CatalogBrandEntity;

  @Column('decimal', { name: 'rating_average', precision: 19, scale: 10, unsigned: true, nullable: true })
  ratingAverage!: string | null;

  @Column('int', { name: 'review_count', unsigned: true, default: 0 })
  reviewCount!: number;

  @Column('varchar', { name: 'badge', length: 40, nullable: true })
  badge!: string | null;

  @Column('boolean', { name: 'is_published', default: false })
  isPublished!: boolean;

  @Column('datetime', { name: 'published_at', precision: 3, nullable: true })
  publishedAt!: Date | null;

  @Column('decimal', { name: 'popularity_score', precision: 19, scale: 6, unsigned: true, default: 0 })
  popularityScore!: string;

  @OneToMany(() => CatalogProductTagEntity, (productTag) => productTag.product)
  tagLinks!: CatalogProductTagEntity[];

  @OneToMany(() => CatalogProductVariantEntity, (variant) => variant.product)
  variants!: CatalogProductVariantEntity[];

  @OneToMany(() => CatalogProductImageEntity, (image) => image.product)
  images!: CatalogProductImageEntity[];

  @OneToMany(() => CatalogProductRecommendationEntity, (recommendation) => recommendation.sourceProduct)
  recommendations!: CatalogProductRecommendationEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
