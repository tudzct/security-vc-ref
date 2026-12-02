import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CannotExecuteNotConnectedError, ConnectionIsNotSetError, QueryFailedError, Repository } from 'typeorm';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { CatalogBrand } from './entities/catalog-brand.entity';
import { CatalogCategory } from './entities/catalog-category.entity';
import { ProductContentItem } from './entities/product-content-item.entity';
import { ProductImage } from './entities/product-image.entity';
import { Product } from './entities/product.entity';
import { ProductRecommendation } from './entities/product-recommendation.entity';
import { ProductVariantImage } from './entities/product-variant-image.entity';
import { ProductVariantSpecification } from './entities/product-variant-specification.entity';
import { ProductVariant } from './entities/product-variant.entity';

const PRODUCT_NOT_FOUND = 'This product is not available.';
const VARIANT_NOT_FOUND = 'This product configuration is not available.';
const CATALOG_UNAVAILABLE = 'The product catalog is temporarily unavailable. Please try again later.';
const INTERNAL_ERROR = 'Unable to complete your request. Please try again later.';
const DATABASE_CONNECTION_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EAI_AGAIN',
  'ENOTFOUND',
  'EAI_FAIL',
  'PROTOCOL_CONNECTION_LOST',
]);

interface ProductImageResponse {
  id: string;
  url: string;
  alt: string;
}

interface VariantResponse {
  id: string;
  sku: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  colorHex: string | null;
  price: number;
  compareAtPrice: number | null;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK';
  maxQuantity: number;
  images: ProductImageResponse[];
  specifications: Array<{ label: string; value: string }>;
}

interface ProductCardResponse {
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

export interface ProductDetailsResponse {
  product: {
    id: string;
    slug: string;
    name: string;
    brand: { slug: string; name: string };
    category: { slug: string; name: string };
    currency: 'USD';
    ratingAverage: number | null;
    reviewCount: number;
    images: ProductImageResponse[];
    description: string[];
    features: string[];
    shippingInformation: Array<{ label: string; value: string }>;
    additionalInformation: Array<{ label: string; value: string }>;
    defaultVariantId: string;
    variants: VariantResponse[];
  };
  selectedVariantId: string;
  recommendations: {
    related: ProductCardResponse[];
    accessories: ProductCardResponse[];
    brandProducts: ProductCardResponse[];
    featured: ProductCardResponse[];
  };
}

interface RecommendationRow extends ProductCardResponse {
  groupKey: string;
  displayOrder: number;
}

@Injectable()
export class ProductDetailsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(CatalogBrand) private readonly brands: Repository<CatalogBrand>,
    @InjectRepository(CatalogCategory) private readonly categories: Repository<CatalogCategory>,
    @InjectRepository(ProductVariant) private readonly variants: Repository<ProductVariant>,
    @InjectRepository(ProductImage) private readonly productImages: Repository<ProductImage>,
    @InjectRepository(ProductVariantImage) private readonly variantImages: Repository<ProductVariantImage>,
    @InjectRepository(ProductVariantSpecification) private readonly specifications: Repository<ProductVariantSpecification>,
    @InjectRepository(ProductContentItem) private readonly contentItems: Repository<ProductContentItem>,
    @InjectRepository(ProductRecommendation) private readonly recommendations: Repository<ProductRecommendation>,
  ) {}

  async getDetails(slug: string, requestedVariantId?: string): Promise<ProductDetailsResponse> {
    try {
      const product = await this.products.findOne({ where: { slug, publicationStatus: 'PUBLISHED' } });
      if (!product) throw new CatalogApiError(404, PRODUCT_NOT_FOUND);

      const variants = await this.variants.find({
        where: { productId: product.id, publicationStatus: 'PUBLISHED' },
        order: { displayOrder: 'ASC', id: 'ASC' },
      });
      if (variants.length === 0) throw new CatalogApiError(404, PRODUCT_NOT_FOUND);

      const selectedVariantId = requestedVariantId ?? product.defaultVariantId;
      const selectedVariant = variants.find((variant) => variant.id === selectedVariantId);
      if (!selectedVariant) {
        if (!requestedVariantId && product.defaultVariantId) throw new CatalogApiError(500, INTERNAL_ERROR);
        throw new CatalogApiError(404, VARIANT_NOT_FOUND);
      }

      const [brand, category, productImages, content, allVariantImages, allSpecifications, recommendations] = await Promise.all([
        this.brands.findOne({ where: { id: product.brandId }, select: { slug: true, name: true } }),
        this.categories.findOne({ where: { id: product.categoryId }, select: { slug: true, name: true } }),
        this.productImages.find({ where: { productId: product.id }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.contentItems.find({ where: { productId: product.id }, order: { section: 'ASC', itemIndex: 'ASC' } }),
        this.variantImages.find({ where: variants.map(({ id }) => ({ variantId: id })), order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.specifications.find({ where: variants.map(({ id }) => ({ variantId: id })), order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.getRecommendations(product.id),
      ]);
      if (!brand || !category) throw new CatalogApiError(500, INTERNAL_ERROR);

      const baseImages = productImages.map((image) => this.toImage(image.id, image.imageUrl, image.altText));
      const variantImageMap = new Map<string, ProductImageResponse[]>();
      for (const image of allVariantImages) {
        const images = variantImageMap.get(image.variantId) ?? [];
        images.push(this.toImage(image.id, image.imageUrl, image.altText));
        variantImageMap.set(image.variantId, images);
      }
      const specificationMap = new Map<string, Array<{ label: string; value: string }>>();
      for (const row of allSpecifications) {
        const values = specificationMap.get(row.variantId) ?? [];
        values.push({ label: row.label, value: row.value });
        specificationMap.set(row.variantId, values);
      }

      const contentFor = (section: string) => content.filter((item) => item.section === section);
      const cards = (group: string) => recommendations
        .filter((item) => item.groupKey === group)
        .slice(0, 3)
        .map((item) => ({
          id: item.id, slug: item.slug, name: item.name, imageUrl: item.imageUrl,
          price: item.price, compareAtPrice: item.compareAtPrice, currency: item.currency,
          ratingAverage: item.ratingAverage, reviewCount: item.reviewCount, badge: item.badge,
        }));
      const productRatingAverage = product.reviewCount === 0
        ? null
        : this.safeInteger(product.ratingSum) / product.reviewCount;

      return {
        product: {
          id: product.id,
          slug: product.slug,
          name: product.name,
          brand: { slug: brand.slug, name: brand.name },
          category: { slug: category.slug, name: category.name },
          currency: 'USD',
          ratingAverage: productRatingAverage,
          reviewCount: product.reviewCount,
          images: baseImages,
          description: contentFor('DESCRIPTION').map((item) => item.textValue),
          features: contentFor('FEATURE').map((item) => item.textValue),
          shippingInformation: contentFor('SHIPPING').map((item) => { if (!item.label) throw new CatalogApiError(500, INTERNAL_ERROR); return { label: item.label, value: item.textValue }; }),
          additionalInformation: contentFor('ADDITIONAL_INFORMATION').map((item) => { if (!item.label) throw new CatalogApiError(500, INTERNAL_ERROR); return { label: item.label, value: item.textValue }; }),
          defaultVariantId: product.defaultVariantId,
          variants: variants.map((variant) => this.toVariant(
            variant,
            variantImageMap.get(variant.id) ?? [],
            baseImages,
            specificationMap.get(variant.id) ?? [],
          )),
        },
        selectedVariantId: selectedVariant.id,
        recommendations: {
          related: cards('RELATED'),
          accessories: cards('ACCESSORY'),
          brandProducts: cards('BRAND'),
          featured: cards('FEATURED'),
        },
      };
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError || error instanceof ConnectionIsNotSetError || error instanceof CannotExecuteNotConnectedError || this.isDatabaseConnectionFailure(error)) {
        throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      }
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  private async getRecommendations(productId: string): Promise<RecommendationRow[]> {
    const rows = await this.recommendations.createQueryBuilder('recommendation')
      .innerJoin(Product, 'target', 'target.id = recommendation.targetProductId AND target.publicationStatus = :published', { published: 'PUBLISHED' })
      .where('recommendation.sourceProductId = :productId', { productId })
      .select('recommendation.groupKey', 'groupKey')
      .addSelect('recommendation.displayOrder', 'displayOrder')
      .addSelect('target.id', 'id')
      .addSelect('target.slug', 'slug')
      .addSelect('target.name', 'name')
      .addSelect('target.imageUrl', 'imageUrl')
      .addSelect('target.priceCents', 'priceCents')
      .addSelect('target.compareAtPriceCents', 'compareAtPriceCents')
      .addSelect('target.ratingSum', 'ratingSum')
      .addSelect('target.reviewCount', 'reviewCount')
      .addSelect('target.badge', 'badge')
      .orderBy('recommendation.groupKey', 'ASC')
      .addOrderBy('recommendation.displayOrder', 'ASC')
      .getRawMany<Record<string, unknown>>();

    return rows.map((row) => {
      const reviewCount = Number(row.reviewCount);
      const ratingSum = this.safeInteger(row.ratingSum);
      return {
        groupKey: String(row.groupKey),
        displayOrder: Number(row.displayOrder),
        id: String(row.id),
        slug: String(row.slug),
        name: String(row.name),
        imageUrl: String(row.imageUrl),
        price: this.safeInteger(row.priceCents),
        compareAtPrice: row.compareAtPriceCents === null ? null : this.safeInteger(row.compareAtPriceCents),
        currency: 'USD',
        ratingAverage: reviewCount === 0 ? null : ratingSum / reviewCount,
        reviewCount,
        badge: typeof row.badge === 'string' ? row.badge : null,
      };
    });
  }

  private toVariant(
    variant: ProductVariant,
    specificImages: ProductImageResponse[],
    productImages: ProductImageResponse[],
    specifications: Array<{ label: string; value: string }>,
  ): VariantResponse {
    const inStock = variant.availableQuantity > 0;
    return {
      id: variant.id,
      sku: variant.sku,
      options: {
        color: variant.optionColor,
        size: variant.optionSize,
        memory: variant.optionMemory,
        storage: variant.optionStorage,
      },
      colorHex: variant.colorHex,
      price: this.safeInteger(variant.priceCents),
      compareAtPrice: variant.compareAtPriceCents === null ? null : this.safeInteger(variant.compareAtPriceCents),
      availability: inStock ? 'IN_STOCK' : 'OUT_OF_STOCK',
      maxQuantity: inStock ? Math.min(variant.availableQuantity, 99) : 0,
      images: specificImages.length > 0 ? specificImages : productImages,
      specifications,
    };
  }

  private toImage(id: string, url: string, alt: string): ProductImageResponse {
    return { id, url, alt };
  }

  private safeInteger(value: unknown): number {
    if (typeof value !== 'string' && typeof value !== 'number') throw new CatalogApiError(500, INTERNAL_ERROR);
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 0) throw new CatalogApiError(500, INTERNAL_ERROR);
    return number;
  }

  private isDatabaseConnectionFailure(error: unknown): boolean {
    const pending: unknown[] = [error];
    const seen = new Set<object>();
    while (pending.length > 0) {
      const current = pending.pop();
      if (typeof current !== 'object' || current === null || seen.has(current)) continue;
      seen.add(current);
      if ('code' in current && typeof current.code === 'string' && DATABASE_CONNECTION_ERROR_CODES.has(current.code)) return true;
      if ('message' in current && typeof current.message === 'string' && this.isKnownConnectionMessage(current.message)) return true;
      if ('cause' in current) pending.push(current.cause);
      if ('driverError' in current) pending.push(current.driverError);
    }
    return false;
  }

  private isKnownConnectionMessage(message: string): boolean {
    return /\b(?:ECONNREFUSED|ECONNRESET|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|EAI_AGAIN|ENOTFOUND|EAI_FAIL|EPIPE|PROTOCOL_CONNECTION_LOST)\b|connection (?:is )?lost|server has gone away|socket hang up/i.test(message);
  }
}
