import { BadRequestException, HttpException, Injectable, InternalServerErrorException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository, SelectQueryBuilder } from 'typeorm';
import { ProductQueryDto } from './dto/product-query.dto';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogProductEntity } from './entities/catalog-product.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';

const maxPriceCents = 100_000_000;
const maxPage = 1_000_000;
const pageSize = 24;

export interface CatalogOption { slug: string; name: string }
export interface ProductCard {
  id: string; slug: string; name: string; imageUrl: string; price: number;
  compareAtPrice: number | null; currency: 'USD'; ratingAverage: number | null;
  reviewCount: number; badge: string | null;
}

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(CatalogCategoryEntity) private readonly categories: Repository<CatalogCategoryEntity>,
    @InjectRepository(CatalogBrandEntity) private readonly brands: Repository<CatalogBrandEntity>,
    @InjectRepository(CatalogTagEntity) private readonly tags: Repository<CatalogTagEntity>,
    @InjectRepository(CatalogProductEntity) private readonly products: Repository<CatalogProductEntity>,
  ) {}

  async getFilterOptions() {
    try {
      const [categories, brands, tags, range] = await Promise.all([
        this.categories.find({ select: { slug: true, name: true }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.brands.find({ select: { slug: true, name: true }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.tags.find({ select: { slug: true, name: true }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.products.createQueryBuilder('product')
          .select('MIN(product.priceAmount)', 'minimum')
          .addSelect('MAX(product.priceAmount)', 'maximum')
          .where('product.publicationStatus = :status', { status: 'PUBLISHED' })
          .getRawOne<{ minimum: string | null; maximum: string | null }>(),
      ]);
      return {
        message: 'Catalog filters retrieved.',
        data: {
          currency: 'USD' as const,
          categories: categories.map(toOption), brands: brands.map(toOption), tags: tags.map(toOption),
          priceRange: range?.minimum === null || range?.minimum === undefined || range.maximum === null
            ? null : { min: decimalToCents(range.minimum), max: decimalToCents(range.maximum) },
        },
      };
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  async getProducts(input: ProductQueryDto) {
    try {
      const query = this.normalizeQuery(input);
      await this.validateSlugs(query.category, query.brands, query.tags);
      const builder = this.products.createQueryBuilder('product')
        .where('product.publicationStatus = :status', { status: 'PUBLISHED' });
      this.applyFilters(builder, query);
      const totalItems = await builder.getCount();
      const totalPages = Math.ceil(totalItems / pageSize);
      const page = totalPages === 0 ? 1 : Math.min(query.page, totalPages);
      this.applyOrder(builder, query.sort);
      const items = await builder.skip((page - 1) * pageSize).take(pageSize).getMany();
      return {
        message: 'Products retrieved.',
        data: { items: items.map(toProductCard), pagination: { page, pageSize, totalItems, totalPages } },
      };
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  private normalizeQuery(input: ProductQueryDto) {
    const q = input.q?.trim() || undefined;
    if (q && Array.from(q).length > 100) this.invalid();
    const brands = unique(input.brand ?? []);
    const tags = unique(input.tag ?? []);
    if (brands.length > 20 || tags.length > 20) this.invalid();
    const minPrice = parseBound(input.minPrice);
    const maxPrice = parseBound(input.maxPrice);
    if ((minPrice !== undefined && minPrice > maxPriceCents)
      || (maxPrice !== undefined && maxPrice > maxPriceCents)
      || (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)) this.invalid();
    const page = input.page === undefined ? 1 : Number(input.page);
    if (!Number.isSafeInteger(page) || page < 1 || page > maxPage) this.invalid();
    return { q, category: input.category, brands, tags, minPrice, maxPrice, rating: input.rating, sort: input.sort ?? 'popular', page };
  }

  private async validateSlugs(category: string | undefined, brands: string[], tags: string[]): Promise<void> {
    const [categoryCount, brandCount, tagCount] = await Promise.all([
      category ? this.categories.countBy({ slug: category }) : Promise.resolve(0),
      brands.length ? this.brands.createQueryBuilder('brand').where('brand.slug IN (:...brands)', { brands }).getCount() : Promise.resolve(0),
      tags.length ? this.tags.createQueryBuilder('tag').where('tag.slug IN (:...tags)', { tags }).getCount() : Promise.resolve(0),
    ]);
    if ((category && categoryCount !== 1) || brandCount !== brands.length || tagCount !== tags.length) this.invalid();
  }

  private applyFilters(builder: SelectQueryBuilder<CatalogProductEntity>, query: ReturnType<CatalogService['normalizeQuery']>): void {
    if (query.q) builder.andWhere('(LOWER(product.name) LIKE :phrase OR LOWER(product.sku) LIKE :phrase)', { phrase: `%${escapeLike(query.q.toLowerCase())}%` });
    if (query.category) builder.innerJoin('product.category', 'category').andWhere('category.slug = :category', { category: query.category });
    if (query.brands.length) builder.innerJoin('product.brand', 'brand').andWhere('brand.slug IN (:...brands)', { brands: query.brands });
    if (query.tags.length) builder.andWhere(
      `EXISTS (SELECT 1 FROM catalog_product_tags filtered_pt INNER JOIN catalog_tags filtered_tag ON filtered_tag.id = filtered_pt.tag_id
        WHERE filtered_pt.product_id = product.id AND filtered_tag.slug IN (:...tags))`, { tags: query.tags },
    );
    if (query.minPrice !== undefined) builder.andWhere('product.priceAmount >= :minimum', { minimum: centsToDecimal(query.minPrice) });
    if (query.maxPrice !== undefined) builder.andWhere('product.priceAmount <= :maximum', { maximum: centsToDecimal(query.maxPrice) });
    if (query.rating === '5') builder.andWhere('product.ratingAverage = 5 AND product.reviewCount > 0');
  }

  private applyOrder(builder: SelectQueryBuilder<CatalogProductEntity>, sort: string): void {
    if (sort === 'price_asc') builder.orderBy('product.priceAmount', 'ASC');
    else if (sort === 'price_desc') builder.orderBy('product.priceAmount', 'DESC');
    else if (sort === 'newest') builder.orderBy('product.publishedAt', 'DESC');
    else builder.orderBy('product.popularityScore', 'DESC');
    builder.addOrderBy('product.id', 'ASC');
  }

  private invalid(): never {
    throw new BadRequestException('Please correct the highlighted fields.');
  }

  private mapFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) return new ServiceUnavailableException('The product catalog is temporarily unavailable. Please try again later.');
    return new InternalServerErrorException('Unable to complete your request. Please try again later.');
  }
}

function unique(values: string[]): string[] { return [...new Set(values)]; }
function toOption(entity: CatalogCategoryEntity | CatalogBrandEntity | CatalogTagEntity): CatalogOption { return { slug: entity.slug, name: entity.name }; }
function parseBound(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) throw new BadRequestException('Please correct the highlighted fields.');
  return parsed;
}
function centsToDecimal(value: number): string { return `${Math.floor(value / 100)}.${String(value % 100).padStart(2, '0')}`; }
function decimalToCents(value: string): number {
  const [whole, fraction = ''] = value.split('.');
  const cents = `${fraction}00`.slice(0, 2);
  return Number(BigInt(whole) * 100n + BigInt(cents));
}
function escapeLike(value: string): string { return value.replace(/[\\%_]/g, (character) => `\\${character}`); }
function toProductCard(product: CatalogProductEntity): ProductCard {
  return {
    id: product.id, slug: product.slug, name: product.name, imageUrl: product.imageUrl,
    price: decimalToCents(product.priceAmount),
    compareAtPrice: product.compareAtPriceAmount === null ? null : decimalToCents(product.compareAtPriceAmount),
    currency: product.currency, ratingAverage: product.ratingAverage === null ? null : Number(product.ratingAverage),
    reviewCount: product.reviewCount, badge: product.badge,
  };
}
