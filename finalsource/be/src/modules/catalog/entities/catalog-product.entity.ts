import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CatalogBrandEntity } from './catalog-brand.entity';
import { CatalogCategoryEntity } from './catalog-category.entity';
import { CatalogProductTagEntity } from './catalog-product-tag.entity';
import { CatalogProductAssociationEntity } from './catalog-product-association.entity';
import { CatalogProductImageEntity } from './catalog-product-image.entity';
import { CatalogProductVariantEntity } from './catalog-product-variant.entity';

export type PublicationStatus = 'DRAFT' | 'PUBLISHED';

@Entity({ name: 'catalog_products' })
@Check('chk_catalog_products_price_amount', 'price_amount >= 0')
@Check('chk_catalog_products_compare_price', 'compare_at_price_amount IS NULL OR compare_at_price_amount > price_amount')
@Check('chk_catalog_products_currency', "currency = 'USD'")
@Check('chk_catalog_products_publication_status', "publication_status IN ('DRAFT','PUBLISHED')")
@Check('chk_catalog_products_rating_average', '(rating_average IS NULL AND review_count = 0) OR (rating_average BETWEEN 0 AND 5 AND review_count > 0)')
@Index('idx_catalog_products_status_popularity_id', ['publicationStatus', 'popularityScore', 'id'])
@Index('idx_catalog_products_status_price_id', ['publicationStatus', 'priceAmount', 'id'])
@Index('idx_catalog_products_status_published_at_id', ['publicationStatus', 'publishedAt', 'id'])
@Index('idx_catalog_products_status_rating_reviews', ['publicationStatus', 'ratingAverage', 'reviewCount'])
@Index('idx_catalog_products_category_id', ['categoryId'])
@Index('idx_catalog_products_brand_id', ['brandId'])
export class CatalogProductEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'slug', type: 'varchar', length: 191, unique: true })
  slug!: string;

  @Column({ name: 'sku', type: 'varchar', length: 100, unique: true })
  sku!: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name!: string;

  @Column({ name: 'image_url', type: 'varchar', length: 2048 })
  imageUrl!: string;

  @Column({ name: 'price_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true })
  priceAmount!: string;

  @Column({ name: 'compare_at_price_amount', type: 'decimal', precision: 19, scale: 4, unsigned: true, nullable: true })
  compareAtPriceAmount!: string | null;

  @Column({ name: 'currency', type: 'char', length: 3, default: 'USD' })
  currency!: 'USD';

  @Column({ name: 'publication_status', type: 'varchar', length: 16, default: 'DRAFT' })
  publicationStatus!: PublicationStatus;

  @Column({ name: 'published_at', type: 'datetime', precision: 3, nullable: true })
  publishedAt!: Date | null;

  @Column({ name: 'popularity_score', type: 'bigint', unsigned: true, default: 0 })
  popularityScore!: string;

  @Column({ name: 'rating_average', type: 'decimal', precision: 3, scale: 2, unsigned: true, nullable: true })
  ratingAverage!: string | null;

  @Column({ name: 'review_count', type: 'int', unsigned: true, default: 0 })
  reviewCount!: number;

  @Column({ name: 'badge', type: 'varchar', length: 40, nullable: true })
  badge!: string | null;

  @Column({ name: 'category_id', type: 'bigint', unsigned: true })
  categoryId!: string;

  @ManyToOne(() => CatalogCategoryEntity, (category) => category.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id', foreignKeyConstraintName: 'fk_catalog_products_categories' })
  category!: CatalogCategoryEntity;

  @Column({ name: 'brand_id', type: 'bigint', unsigned: true })
  brandId!: string;

  @Column({ name: 'seller_name', type: 'varchar', length: 160, nullable: true })
  sellerName!: string | null;

  @ManyToOne(() => CatalogBrandEntity, (brand) => brand.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'brand_id', foreignKeyConstraintName: 'fk_catalog_products_brands' })
  brand!: CatalogBrandEntity;

  @OneToMany(() => CatalogProductTagEntity, (productTag) => productTag.product)
  productTags!: CatalogProductTagEntity[];

  @Column({ name: 'description', type: 'json' })
  description!: unknown;

  @Column({ name: 'features', type: 'json' })
  features!: unknown;

  @Column({ name: 'shipping_information', type: 'json' })
  shippingInformation!: unknown;

  @Column({ name: 'additional_information', type: 'json' })
  additionalInformation!: unknown;

  @Column({ name: 'default_variant_id', type: 'char', length: 36, unique: true })
  defaultVariantId!: string;

  @OneToMany(() => CatalogProductVariantEntity, (variant) => variant.product)
  variants!: CatalogProductVariantEntity[];

  @OneToMany(() => CatalogProductImageEntity, (image) => image.product)
  images!: CatalogProductImageEntity[];

  @OneToMany(() => CatalogProductAssociationEntity, (association) => association.sourceProduct)
  outgoingAssociations!: CatalogProductAssociationEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
