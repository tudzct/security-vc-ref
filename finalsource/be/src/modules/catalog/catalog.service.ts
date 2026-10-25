import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { catalogError, CatalogHttpException } from './catalog-error';
import { ProductQueryDto } from './dto/product-query.dto';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';
import { ProductEntity } from './entities/product.entity';

const pageSize = 24;

interface FilterOption { slug: string; name: string }
export interface FilterPayload { currency: 'USD'; categories: FilterOption[]; brands: FilterOption[]; tags: FilterOption[]; priceRange: { min: number; max: number } | null }
interface ProductSummary { id: string; slug: string; name: string; imageUrl: string; price: number; compareAtPrice: number | null; currency: 'USD'; ratingAverage: number | null; reviewCount: number; badge: string | null }
export interface ProductPayload { items: ProductSummary[]; pagination: { page: number; pageSize: number; totalItems: number; totalPages: number } }

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>,
    @InjectRepository(CatalogCategoryEntity) private readonly categories: Repository<CatalogCategoryEntity>,
    @InjectRepository(CatalogBrandEntity) private readonly brands: Repository<CatalogBrandEntity>,
    @InjectRepository(CatalogTagEntity) private readonly tags: Repository<CatalogTagEntity>,
  ) {}

  async getFilters(): Promise<{ message: string; data: FilterPayload }> {
    try {
      const [categories, brands, tags, range] = await Promise.all([
        this.categories.find({ select: { slug: true, name: true }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.brands.find({ select: { slug: true, name: true }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.tags.find({ select: { slug: true, name: true }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.products.createQueryBuilder('product').select('MIN(product.priceCents)', 'min').addSelect('MAX(product.priceCents)', 'max').where('product.publicationStatus = :status', { status: 'PUBLISHED' }).getRawOne<{ min: string | null; max: string | null }>(),
      ]);
      return { message: 'Catalog filters retrieved.', data: { currency: 'USD', categories, brands, tags, priceRange: range?.min === null || range?.min === undefined || range.max === null ? null : { min: Number(range.min), max: Number(range.max) } } };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  async getProducts(query: ProductQueryDto): Promise<{ message: string; data: ProductPayload }> {
    if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
      throw catalogError.validation({ maxPrice: ['Maximum price must be greater than or equal to minimum price.'] });
    }
    try {
      await this.validateSlugs(query);
      const totalItems = await this.buildQuery(query).getCount();
      const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize);
      const actualPage = totalPages === 0 ? 1 : Math.min(query.page, totalPages);
      const entities = totalItems === 0 ? [] : await this.buildQuery(query).skip((actualPage - 1) * pageSize).take(pageSize).getMany();
      return {
        message: 'Products retrieved.',
        data: {
          items: entities.map((product) => ({
            id: product.id,
            slug: product.slug,
            name: product.name,
            imageUrl: product.imageUrl,
            price: Number(product.priceCents),
            compareAtPrice: product.compareAtPriceCents === null ? null : Number(product.compareAtPriceCents),
            currency: product.currency,
            ratingAverage: product.ratingAverage === null ? null : Number(product.ratingAverage),
            reviewCount: product.reviewCount,
            badge: product.badge,
          })),
          pagination: { page: actualPage, pageSize, totalItems, totalPages },
        },
      };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  private buildQuery(query: ProductQueryDto): SelectQueryBuilder<ProductEntity> {
    const builder = this.products.createQueryBuilder('product').where('product.publicationStatus = :published', { published: 'PUBLISHED' });
    if (query.q) {
      builder.addSelect('product.sku').andWhere(new Brackets((where) => {
        where.where('product.name LIKE :phrase', { phrase: `%${this.escapeLike(query.q ?? '')}%` }).orWhere('product.sku LIKE :phrase', { phrase: `%${this.escapeLike(query.q ?? '')}%` });
      }));
    }
    if (query.category) builder.andWhere('product.categoryId = (SELECT id FROM catalog_categories WHERE slug = :category)', { category: query.category });
    if (query.brand?.length) builder.andWhere('product.brandId IN (SELECT id FROM catalog_brands WHERE slug IN (:...brands))', { brands: query.brand });
    if (query.tag?.length) builder.andWhere(`EXISTS (SELECT 1 FROM product_tags product_tag INNER JOIN catalog_tags catalog_tag ON catalog_tag.id = product_tag.tag_id WHERE product_tag.product_id = product.id AND catalog_tag.slug IN (:...tags))`, { tags: query.tag });
    if (query.minPrice !== undefined) builder.andWhere('product.priceCents >= :minPrice', { minPrice: query.minPrice });
    if (query.maxPrice !== undefined) builder.andWhere('product.priceCents <= :maxPrice', { maxPrice: query.maxPrice });
    if (query.rating === 5) builder.andWhere('product.ratingAverage = 5 AND product.reviewCount > 0');
    const direction = query.sort === 'price_asc' ? 'ASC' : 'DESC';
    const column = query.sort === 'price_asc' || query.sort === 'price_desc' ? 'product.priceCents' : query.sort === 'newest' ? 'product.publishedAt' : 'product.popularityScore';
    return builder.orderBy(column, direction).addOrderBy('product.id', 'ASC');
  }

  private async validateSlugs(query: ProductQueryDto): Promise<void> {
    const errors: Record<string, string[]> = {};
    if (query.category && await this.categories.count({ where: { slug: query.category } }) !== 1) errors.category = ['Select a valid category.'];
    if (query.brand?.length) {
      const count = await this.brands.createQueryBuilder('brand').where('brand.slug IN (:...slugs)', { slugs: query.brand }).getCount();
      if (count !== query.brand.length) errors.brand = ['Select valid brands.'];
    }
    if (query.tag?.length) {
      const count = await this.tags.createQueryBuilder('tag').where('tag.slug IN (:...slugs)', { slugs: query.tag }).getCount();
      if (count !== query.tag.length) errors.tag = ['Select valid tags.'];
    }
    if (Object.keys(errors).length > 0) throw catalogError.validation(errors);
  }

  private escapeLike(value: string): string {
    return value.replace(/[\\%_]/g, (character) => `\\${character}`);
  }

  private rethrow(error: unknown): never {
    if (error instanceof CatalogHttpException) throw error;
    if (error instanceof Error && /ECONNREFUSED|PROTOCOL_CONNECTION_LOST|ETIMEDOUT/i.test(error.message)) throw catalogError.unavailable();
    throw catalogError.internal();
  }
}
