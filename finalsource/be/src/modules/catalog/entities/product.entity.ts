import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CatalogBrandEntity } from './catalog-brand.entity';
import { CatalogCategoryEntity } from './catalog-category.entity';
import { ProductTagEntity } from './product-tag.entity';

export type PublicationStatus = 'DRAFT' | 'PUBLISHED';

@Entity({ name: 'products' })
@Index('uq_products_slug', ['slug'], { unique: true })
@Index('uq_products_sku', ['sku'], { unique: true })
@Index('idx_products_publication_popularity_id', ['publicationStatus', 'popularityScore', 'id'])
@Index('idx_products_publication_price_id', ['publicationStatus', 'priceCents', 'id'])
@Index('idx_products_publication_published_at_id', ['publicationStatus', 'publishedAt', 'id'])
@Index('idx_products_publication_category_id', ['publicationStatus', 'categoryId', 'id'])
@Index('idx_products_publication_brand_id', ['publicationStatus', 'brandId', 'id'])
@Index('idx_products_publication_rating_id', ['publicationStatus', 'ratingAverage', 'reviewCount', 'id'])
export class ProductEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'slug', type: 'varchar', length: 160 }) slug!: string;
  @Column({ name: 'sku', type: 'varchar', length: 100, select: false }) sku!: string;
  @Column({ name: 'name', type: 'varchar', length: 255 }) name!: string;
  @Column({ name: 'image_url', type: 'varchar', length: 512 }) imageUrl!: string;
  @Column({ name: 'price_cents', type: 'decimal', precision: 19, scale: 0 }) priceCents!: string;
  @Column({ name: 'compare_at_price_cents', type: 'decimal', precision: 19, scale: 0, nullable: true }) compareAtPriceCents!: string | null;
  @Column({ name: 'currency', type: 'char', length: 3, default: 'USD' }) currency!: 'USD';
  @Column({ name: 'category_id', type: 'char', length: 36 }) categoryId!: string;
  @Column({ name: 'brand_id', type: 'char', length: 36 }) brandId!: string;
  @Column({ name: 'seller_name', type: 'varchar', length: 255, nullable: true }) sellerName!: string | null;
  @Column({ name: 'publication_status', type: 'varchar', length: 16, default: 'DRAFT' }) publicationStatus!: PublicationStatus;
  @Column({ name: 'rating_average', type: 'decimal', precision: 3, scale: 2, nullable: true }) ratingAverage!: string | null;
  @Column({ name: 'review_count', type: 'int', unsigned: true, default: 0 }) reviewCount!: number;
  @Column({ name: 'badge', type: 'varchar', length: 32, nullable: true }) badge!: string | null;
  @Column({ name: 'published_at', type: 'datetime', precision: 3, nullable: true }) publishedAt!: Date | null;
  @Column({ name: 'popularity_score', type: 'decimal', precision: 19, scale: 4, default: '0.0000' }) popularityScore!: string;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;

  @ManyToOne(() => CatalogCategoryEntity, (category) => category.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id', referencedColumnName: 'id' }) category!: CatalogCategoryEntity;
  @ManyToOne(() => CatalogBrandEntity, (brand) => brand.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'brand_id', referencedColumnName: 'id' }) brand!: CatalogBrandEntity;
  @OneToMany(() => ProductTagEntity, (productTag) => productTag.product) productTags!: ProductTagEntity[];
}
