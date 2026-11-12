import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository, SelectQueryBuilder } from 'typeorm';
import { CatalogError } from './catalog-error';
import { ProductQueryDto } from './dto/product-query.dto';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogProductAssociationEntity, ProductAssociationType } from './entities/catalog-product-association.entity';
import { CatalogProductEntity } from './entities/catalog-product.entity';
import { CatalogProductVariantEntity } from './entities/catalog-product-variant.entity';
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
interface ProductImage { id: string; url: string; alt: string }
interface LabelValue { label: string; value: string }
interface ProductVariant {
  id: string; sku: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  colorHex: string | null; price: number; compareAtPrice: number | null;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK'; maxQuantity: number;
  images: ProductImage[]; specifications: LabelValue[];
}

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(CatalogCategoryEntity) private readonly categories: Repository<CatalogCategoryEntity>,
    @InjectRepository(CatalogBrandEntity) private readonly brands: Repository<CatalogBrandEntity>,
    @InjectRepository(CatalogTagEntity) private readonly tags: Repository<CatalogTagEntity>,
    @InjectRepository(CatalogProductEntity) private readonly products: Repository<CatalogProductEntity>,
    @InjectRepository(CatalogProductAssociationEntity) private readonly associations: Repository<CatalogProductAssociationEntity>,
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

  async getProductDetail(slug: string, requestedVariantId?: string) {
    try {
      const product = await this.products.findOne({
        where: { slug, publicationStatus: 'PUBLISHED' },
        relations: { brand: true, category: true, images: true, variants: { images: true } },
      });
      if (!product) throw productNotFound();

      const variants = product.variants
        .filter((variant) => variant.publicationStatus === 'PUBLISHED')
        .sort((left, right) => left.displayOrder - right.displayOrder || left.id.localeCompare(right.id));
      if (variants.length === 0) throw productNotFound();

      const selectedId = requestedVariantId ?? product.defaultVariantId;
      const selected = variants.find((variant) => variant.id === selectedId);
      if (!selected) {
        if (requestedVariantId) throw variantNotFound();
        throw productNotFound();
      }

      const associations = await this.associations.find({
        where: { sourceProductId: product.id },
        relations: { targetProduct: { brand: true, category: true } },
        order: { associationType: 'ASC', displayOrder: 'ASC', targetProductId: 'ASC' },
      });
      const productImages = product.images
        .sort((left, right) => left.displayOrder - right.displayOrder || left.id.localeCompare(right.id))
        .map((image) => ({ id: image.publicId, url: image.url, alt: image.alt }));

      return {
        message: 'Product details retrieved.',
        data: {
          product: {
            id: product.id,
            slug: product.slug,
            name: product.name,
            brand: { slug: product.brand.slug, name: product.brand.name },
            category: { slug: product.category.slug, name: product.category.name },
            currency: product.currency,
            ratingAverage: product.ratingAverage === null ? null : Number(product.ratingAverage),
            reviewCount: product.reviewCount,
            images: productImages,
            description: readStringArray(product.description),
            features: readStringArray(product.features),
            shippingInformation: readLabelValues(product.shippingInformation),
            additionalInformation: readLabelValues(product.additionalInformation),
            defaultVariantId: product.defaultVariantId,
            variants: variants.map(toVariant),
          },
          selectedVariantId: selected.id,
          recommendations: toRecommendationGroups(product.id, associations),
        },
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
    if (error instanceof QueryFailedError) {
      return new CatalogError(HttpStatus.SERVICE_UNAVAILABLE, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.');
    }
    return new CatalogError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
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
function toVariant(variant: CatalogProductVariantEntity): ProductVariant {
  return {
    id: variant.id,
    sku: variant.sku,
    options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage },
    colorHex: variant.colorHex,
    price: decimalToCents(variant.priceAmount),
    compareAtPrice: variant.compareAtPriceAmount === null ? null : decimalToCents(variant.compareAtPriceAmount),
    availability: variant.availability,
    maxQuantity: variant.maxQuantity,
    images: variant.images
      .sort((left, right) => left.displayOrder - right.displayOrder || left.id.localeCompare(right.id))
      .map((image) => ({ id: image.publicId, url: image.url, alt: image.alt })),
    specifications: readLabelValues(variant.specifications),
  };
}
function toRecommendationGroups(sourceId: string, associations: CatalogProductAssociationEntity[]) {
  const groups: Record<ProductAssociationType, ProductCard[]> = { RELATED: [], ACCESSORY: [], BRAND_PRODUCT: [], FEATURED: [] };
  for (const association of associations) {
    const target = association.targetProduct;
    if (target.id === sourceId || target.publicationStatus !== 'PUBLISHED' || groups[association.associationType].length >= 3) continue;
    groups[association.associationType].push(toProductCard(target));
  }
  return { related: groups.RELATED, accessories: groups.ACCESSORY, brandProducts: groups.BRAND_PRODUCT, featured: groups.FEATURED };
}
function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value) || !value.every((entry) => typeof entry === 'string' && entry.length > 0)) throw new Error('Invalid catalog string array');
  return value;
}
function readLabelValues(value: unknown): LabelValue[] {
  if (!Array.isArray(value)) throw new Error('Invalid catalog label/value array');
  const result: LabelValue[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || typeof entry.label !== 'string' || entry.label.length === 0 || typeof entry.value !== 'string' || entry.value.length === 0) {
      throw new Error('Invalid catalog label/value entry');
    }
    result.push({ label: entry.label, value: entry.value });
  }
  return result;
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function productNotFound(): CatalogError { return new CatalogError(HttpStatus.NOT_FOUND, 'PRODUCT_NOT_FOUND', 'This product is not available.'); }
function variantNotFound(): CatalogError { return new CatalogError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'); }
