import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In } from 'typeorm';
import type { FindOptionsWhere, Repository } from 'typeorm';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogProductEntity } from './entities/catalog-product.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';
import { CatalogQueryDto } from './dto/catalog-query.dto';

const PAGE_SIZE = 24;
const MAX_QUERY_PRICE = 100_000_000;

export interface CatalogOptionResponse {
  slug: string;
  name: string;
}

export interface CatalogFiltersResponse {
  currency: 'USD';
  categories: CatalogOptionResponse[];
  brands: CatalogOptionResponse[];
  tags: CatalogOptionResponse[];
  priceRange: { min: number; max: number } | null;
}

export interface ProductCardResponse {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  compareAtPrice: number | null;
  currency: 'USD';
  ratingAverage: number | null;
  reviewCount: number;
  badge: string | null;
}

export interface ProductResultsResponse {
  items: ProductCardResponse[];
  pagination: { page: number; pageSize: 24; totalItems: number; totalPages: number };
}

function toSafeInteger(value: string, field: string): number {
  const numberValue = Number(value);
  if (!Number.isSafeInteger(numberValue) || numberValue > MAX_QUERY_PRICE) {
    throw new BadRequestException(`${field} must be a safe integer no greater than 100000000.`);
  }
  return numberValue;
}

function errorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const candidate = error as { code?: unknown; driverError?: { code?: unknown } };
  if (typeof candidate.code === 'string') return candidate.code;
  return typeof candidate.driverError?.code === 'string' ? candidate.driverError.code : undefined;
}

function isDatabaseUnavailable(error: unknown): boolean {
  return ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ER_CON_COUNT_ERROR'].includes(errorCode(error) ?? '');
}

function escapeLike(value: string): string {
  return value.replace(/[!%_]/g, (character) => `!${character}`);
}

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(CatalogCategoryEntity) private readonly categories: Repository<CatalogCategoryEntity>,
    @InjectRepository(CatalogBrandEntity) private readonly brands: Repository<CatalogBrandEntity>,
    @InjectRepository(CatalogTagEntity) private readonly tags: Repository<CatalogTagEntity>,
    @InjectRepository(CatalogProductEntity) private readonly products: Repository<CatalogProductEntity>,
  ) {}

  async getFilterOptions(): Promise<CatalogFiltersResponse> {
    try {
      const [categories, brands, tags, priceRange] = await Promise.all([
        this.categories.find({ select: { slug: true, name: true }, order: { sortOrder: 'ASC', id: 'ASC' } }),
        this.brands.find({ select: { slug: true, name: true }, order: { sortOrder: 'ASC', id: 'ASC' } }),
        this.tags.find({ select: { slug: true, name: true }, order: { sortOrder: 'ASC', id: 'ASC' } }),
        this.products.createQueryBuilder('product')
          .select('MIN(product.price)', 'min')
          .addSelect('MAX(product.price)', 'max')
          .where('product.is_published = :published', { published: true })
          .getRawOne<{ min: string | null; max: string | null }>(),
      ]);
      return {
        currency: 'USD',
        categories: categories.map(({ slug, name }) => ({ slug, name })),
        brands: brands.map(({ slug, name }) => ({ slug, name })),
        tags: tags.map(({ slug, name }) => ({ slug, name })),
        priceRange: priceRange?.min === null || priceRange?.min === undefined || priceRange.max === null
          ? null
          : { min: Number(priceRange.min), max: Number(priceRange.max) },
      };
    } catch (error: unknown) {
      if (isDatabaseUnavailable(error)) throw new ServiceUnavailableException('The product catalog is temporarily unavailable. Please try again later.');
      throw error;
    }
  }

  async getProducts(query: CatalogQueryDto): Promise<ProductResultsResponse> {
    try {
      const phrase = query.q?.trim() ?? '';
      if (Array.from(phrase).length > 100) throw new BadRequestException('Please correct the highlighted fields.');
      const minPrice = query.minPrice === undefined ? undefined : toSafeInteger(query.minPrice, 'minPrice');
      const maxPrice = query.maxPrice === undefined ? undefined : toSafeInteger(query.maxPrice, 'maxPrice');
      if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        throw new BadRequestException('Please correct the highlighted fields.');
      }
      const brands = [...new Set(query.brand ?? [])];
      const tags = [...new Set(query.tag ?? [])];
      if (brands.length > 20 || tags.length > 20) throw new BadRequestException('Please correct the highlighted fields.');
      const requestedPage = query.page === undefined ? 1 : Number(query.page);
      if (!Number.isSafeInteger(requestedPage) || requestedPage < 1 || requestedPage > 1_000_000) {
        throw new BadRequestException('Please correct the highlighted fields.');
      }

      await this.assertKnownSlugs(this.categories, query.category ? [query.category] : [], 'category');
      await this.assertKnownSlugs(this.brands, brands, 'brand');
      await this.assertKnownSlugs(this.tags, tags, 'tag');

      const builder = this.products.createQueryBuilder('product')
        .where('product.is_published = :published', { published: true });
      if (phrase) {
        const search = `%${escapeLike(phrase.toLocaleLowerCase())}%`;
        builder.andWhere("(LOWER(product.name) LIKE :search ESCAPE '!' OR LOWER(product.sku) LIKE :search ESCAPE '!')", { search });
      }
      if (query.category) builder.andWhere('product.category_id IN (SELECT category.id FROM catalog_categories category WHERE category.slug = :category)', { category: query.category });
      if (brands.length) builder.andWhere('product.brand_id IN (SELECT brand.id FROM catalog_brands brand WHERE brand.slug IN (:...brands))', { brands });
      if (minPrice !== undefined) builder.andWhere('product.price >= :minPrice', { minPrice });
      if (maxPrice !== undefined) builder.andWhere('product.price <= :maxPrice', { maxPrice });
      if (query.rating === '5') builder.andWhere('product.rating_average = 5 AND product.review_count > 0');
      if (tags.length) {
        builder.andWhere(
          'EXISTS (SELECT 1 FROM catalog_product_tags product_tag INNER JOIN catalog_tags tag ON tag.id = product_tag.tag_id WHERE product_tag.product_id = product.id AND tag.slug IN (:...tags))',
          { tags },
        );
      }

      switch (query.sort ?? 'popular') {
        case 'price_asc': builder.orderBy('product.price', 'ASC'); break;
        case 'price_desc': builder.orderBy('product.price', 'DESC'); break;
        case 'newest': builder.orderBy('product.published_at', 'DESC'); break;
        default: builder.orderBy('product.popularity_score', 'DESC'); break;
      }
      builder.addOrderBy('product.id', 'ASC');

      const totalItems = await builder.getCount();
      const totalPages = Math.ceil(totalItems / PAGE_SIZE);
      const page = totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);
      const products = totalItems === 0 ? [] : await builder.skip((page - 1) * PAGE_SIZE).take(PAGE_SIZE).getMany();
      return {
        items: products.map((product) => ({
          id: product.id,
          slug: product.slug,
          name: product.name,
          imageUrl: product.imageUrl,
          price: Number(product.price),
          compareAtPrice: product.compareAtPrice === null ? null : Number(product.compareAtPrice),
          currency: 'USD',
          ratingAverage: product.ratingAverage === null ? null : Number(product.ratingAverage),
          reviewCount: product.reviewCount,
          badge: product.badge,
        })),
        pagination: { page, pageSize: PAGE_SIZE, totalItems, totalPages },
      };
    } catch (error: unknown) {
      if (error instanceof BadRequestException || error instanceof ServiceUnavailableException) throw error;
      if (isDatabaseUnavailable(error)) throw new ServiceUnavailableException('The product catalog is temporarily unavailable. Please try again later.');
      throw error;
    }
  }

  private async assertKnownSlugs<T extends { slug: string }>(repository: Repository<T>, slugs: string[], field: string): Promise<void> {
    if (slugs.length === 0) return;
    const found = await repository.find({ where: { slug: In(slugs) } as FindOptionsWhere<T> });
    if (found.length !== slugs.length) throw new BadRequestException(`Unknown ${field} filter. Please correct the highlighted fields.`);
  }
}
