import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager, In, QueryFailedError, Repository } from 'typeorm';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { CatalogBrand } from '../catalog/entities/catalog-brand.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantSpecification } from '../catalog/entities/product-variant-specification.entity';
import { BrowserComparisonItem } from './entities/browser-comparison-item.entity';
import { BrowserComparison } from './entities/browser-comparison.entity';
import { isValidComparisonToken, issueComparisonToken } from './comparison-token';

const CATALOG_UNAVAILABLE = 'The product catalog is temporarily unavailable. Please try again later.';
const COMPARISON_UNAVAILABLE = 'Product comparison is temporarily unavailable. Please try again later.';
const VARIANT_NOT_FOUND = 'This product configuration is not available.';
const COMPARISON_LIMIT = 'You can compare at most 3 product configurations. Remove one before adding another.';
const INTERNAL_ERROR = 'Unable to complete your request. Please try again later.';
const MAX_ITEMS = 3;
type Availability = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';

interface CatalogRow {
  variant_id: string;
  product_id: string;
  variant_status: string;
  product_status: string;
  product_slug: string;
  product_name: string;
  product_currency: string;
  product_rating_sum: string;
  product_review_count: number;
  product_seller_name: string | null;
  brand_name: string | null;
  variant_option_color: string | null;
  variant_option_size: string | null;
  variant_option_memory: string | null;
  variant_option_storage: string | null;
  variant_price_cents: string;
  variant_available_quantity: number;
}

interface CurrentVariant {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number;
  status: Exclude<Availability, 'UNAVAILABLE'>;
  ratingAverage: number | null;
  reviewCount: number;
  sellerName: string | null;
  brandName: string | null;
  model: string | null;
  size: string | null;
  weight: string | null;
}

export interface ComparisonItemResponse {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  status: Availability;
  ratingAverage: number | null;
  reviewCount: number | null;
  sellerName: string | null;
  brandName: string | null;
  model: string | null;
  size: string | null;
  weight: string | null;
}

export interface ComparisonResponse {
  itemCount: number;
  items: ComparisonItemResponse[];
}

@Injectable()
export class ComparisonService {
  constructor(
    @InjectRepository(BrowserComparison) private readonly comparisons: Repository<BrowserComparison>,
    @InjectRepository(BrowserComparisonItem) private readonly items: Repository<BrowserComparisonItem>,
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
  ) {}

  async getComparison(browserToken?: string): Promise<{ comparison: ComparisonResponse; browserToken?: string }> {
    let token = this.isValidToken(browserToken) ? browserToken : this.createToken();
    let tokenWasIssued = !this.isValidToken(browserToken);
    try {
      const snapshot = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const repository = manager.getRepository(BrowserComparison);
        let comparison = await this.findForUpdate(manager, this.hashToken(token));
        if (comparison && comparison.expiresAt.getTime() <= Date.now()) {
          await repository.remove(comparison);
          comparison = null;
          token = this.createToken();
          tokenWasIssued = true;
        }
        if (!comparison) {
          comparison = await repository.save(this.createComparison(this.hashToken(token), this.expirationFromNow()));
        }
        const entries = await manager.getRepository(BrowserComparisonItem).find({
          where: { comparisonId: comparison.id },
          order: { displayOrder: 'ASC', id: 'ASC' },
        });
        return entries;
      });
      const resolved = await this.resolveDisplayItems(snapshot);
      return {
        comparison: { itemCount: resolved.length, items: resolved },
        ...(tokenWasIssued ? { browserToken: token } : {}),
      };
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, COMPARISON_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  async includeVariant(browserToken: string | undefined, variantId: string): Promise<{ browserToken: string; itemCount: number }> {
    let token = this.isValidToken(browserToken) ? browserToken : this.createToken();
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const comparisonRepository = manager.getRepository(BrowserComparison);
        const itemRepository = manager.getRepository(BrowserComparisonItem);
        let comparison = await this.findForUpdate(manager, this.hashToken(token));
        if (comparison && comparison.expiresAt.getTime() <= Date.now()) {
          await comparisonRepository.remove(comparison);
          comparison = null;
          token = this.createToken();
        }

        if (comparison) {
          const existing = await itemRepository.findOne({ where: { comparisonId: comparison.id, variantId } });
          if (existing) {
            comparison.expiresAt = this.expirationFromNow();
            await comparisonRepository.save(comparison);
            return { browserToken: token, itemCount: await itemRepository.count({ where: { comparisonId: comparison.id } }) };
          }
        }

        const current = await this.findPublishedVariant(manager, variantId);
        if (!current) throw new CatalogApiError(404, VARIANT_NOT_FOUND);
        if (!comparison) {
          comparison = await comparisonRepository.save(this.createComparison(this.hashToken(token), this.expirationFromNow()));
        }
        const itemCount = await itemRepository.count({ where: { comparisonId: comparison.id } });
        if (itemCount >= MAX_ITEMS) throw new CatalogApiError(409, COMPARISON_LIMIT);
        const displayOrder = await this.nextDisplayOrder(manager, comparison.id);
        await itemRepository.save(this.createItem(comparison.id, current, displayOrder));
        comparison.expiresAt = this.expirationFromNow();
        await comparisonRepository.save(comparison);
        return { browserToken: token, itemCount: itemCount + 1 };
      });
    } catch (error) {
      this.rethrowComparisonFailure(error);
    }
  }

  async removeVariant(browserToken: string | undefined, variantId: string): Promise<{ browserToken: string; itemCount: number }> {
    let token = this.isValidToken(browserToken) ? browserToken : this.createToken();
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const comparisonRepository = manager.getRepository(BrowserComparison);
        const itemRepository = manager.getRepository(BrowserComparisonItem);
        let comparison = await this.findForUpdate(manager, this.hashToken(token));
        if (comparison && comparison.expiresAt.getTime() <= Date.now()) {
          await comparisonRepository.remove(comparison);
          comparison = null;
          token = this.createToken();
        }
        if (!comparison) {
          comparison = await comparisonRepository.save(this.createComparison(this.hashToken(token), this.expirationFromNow()));
        }
        const item = await itemRepository.findOne({ where: { comparisonId: comparison.id, variantId } });
        if (item) await itemRepository.remove(item);
        comparison.expiresAt = this.expirationFromNow();
        await comparisonRepository.save(comparison);
        return { browserToken: token, itemCount: await itemRepository.count({ where: { comparisonId: comparison.id } }) };
      });
    } catch (error) {
      this.rethrowComparisonFailure(error);
    }
  }

  private async resolveDisplayItems(entries: BrowserComparisonItem[]): Promise<ComparisonItemResponse[]> {
    if (entries.length === 0) return [];
    try {
      const variantIds = [...new Set(entries.map((entry) => entry.variantId))];
      const rows = await this.catalogRows(this.dataSource.manager, variantIds);
      const currentById = new Map<string, CurrentVariant>();
      for (const row of rows) {
        if (row.product_status !== 'PUBLISHED' || row.variant_status !== 'PUBLISHED') continue;
        currentById.set(row.variant_id, this.toCurrentVariant(row));
      }
      const current = [...currentById.values()];
      const liveIds = current.map((item) => item.variantId);
      const productIds = [...new Set(current.map((item) => item.productId))];
      const [variantImages, productImages, specifications] = liveIds.length === 0
        ? [[], [], []]
        : await Promise.all([
          this.dataSource.getRepository(ProductVariantImage).find({ where: { variantId: In(liveIds) }, order: { displayOrder: 'ASC', id: 'ASC' } }),
          this.dataSource.getRepository(ProductImage).find({ where: { productId: In(productIds) }, order: { displayOrder: 'ASC', id: 'ASC' } }),
          this.dataSource.getRepository(ProductVariantSpecification).find({
            where: { variantId: In(liveIds), label: In(['Model', 'Weight']) },
            order: { displayOrder: 'ASC', id: 'ASC' },
          }),
        ]);
      const variantImageById = new Map<string, string>();
      for (const image of variantImages) if (!variantImageById.has(image.variantId)) variantImageById.set(image.variantId, image.imageUrl);
      const productImageById = new Map<string, string>();
      for (const image of productImages) if (!productImageById.has(image.productId)) productImageById.set(image.productId, image.imageUrl);
      const modelById = new Map<string, string>();
      const weightById = new Map<string, string>();
      for (const specification of specifications) {
        if (specification.label === 'Model' && !modelById.has(specification.variantId)) modelById.set(specification.variantId, specification.value);
        if (specification.label === 'Weight' && !weightById.has(specification.variantId)) weightById.set(specification.variantId, specification.value);
      }
      for (const item of current) {
        item.imageUrl = variantImageById.get(item.variantId) ?? productImageById.get(item.productId) ?? null;
        item.model = modelById.get(item.variantId) ?? null;
        item.weight = weightById.get(item.variantId) ?? null;
      }
      return entries.map((entry) => {
        const live = currentById.get(entry.variantId);
        return live ? {
          variantId: live.variantId, productId: live.productId, slug: live.slug, name: live.name,
          options: live.options, imageUrl: live.imageUrl, currency: 'USD', price: live.price,
          status: live.status, ratingAverage: live.ratingAverage, reviewCount: live.reviewCount,
          sellerName: live.sellerName, brandName: live.brandName, model: live.model,
          size: live.size, weight: live.weight,
        } : this.toUnavailableItem(entry);
      });
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  private async findPublishedVariant(manager: EntityManager, variantId: string): Promise<CurrentVariant | null> {
    try {
      const row = (await this.catalogRows(manager, [variantId]))[0];
      if (!row || row.product_status !== 'PUBLISHED' || row.variant_status !== 'PUBLISHED') return null;
      if (row.product_currency !== 'USD') throw new CatalogApiError(500, INTERNAL_ERROR);
      const [variantImages, productImages, specifications] = await Promise.all([
        manager.getRepository(ProductVariantImage).find({ where: { variantId }, order: { displayOrder: 'ASC', id: 'ASC' }, take: 1 }),
        manager.getRepository(ProductImage).find({ where: { productId: row.product_id }, order: { displayOrder: 'ASC', id: 'ASC' }, take: 1 }),
        manager.getRepository(ProductVariantSpecification).find({
          where: { variantId, label: In(['Model', 'Weight']) }, order: { displayOrder: 'ASC', id: 'ASC' },
        }),
      ]);
      const item = this.toCurrentVariant(row);
      item.imageUrl = variantImages[0]?.imageUrl ?? productImages[0]?.imageUrl ?? null;
      item.model = specifications.find((specification) => specification.label === 'Model')?.value ?? null;
      item.weight = specifications.find((specification) => specification.label === 'Weight')?.value ?? null;
      return item;
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  private async catalogRows(manager: EntityManager, variantIds: string[]): Promise<CatalogRow[]> {
    if (variantIds.length === 0) return [];
    return manager.getRepository(ProductVariant).createQueryBuilder('variant')
      .innerJoin(Product, 'product', 'product.id = variant.productId')
      .leftJoin(CatalogBrand, 'brand', 'brand.id = product.brandId')
      .select('variant.id', 'variant_id')
      .addSelect('variant.productId', 'product_id')
      .addSelect('variant.publicationStatus', 'variant_status')
      .addSelect('product.publicationStatus', 'product_status')
      .addSelect('product.slug', 'product_slug')
      .addSelect('product.name', 'product_name')
      .addSelect('product.currency', 'product_currency')
      .addSelect('product.ratingSum', 'product_rating_sum')
      .addSelect('product.reviewCount', 'product_review_count')
      .addSelect('product.comparisonSellerName', 'product_seller_name')
      .addSelect('brand.name', 'brand_name')
      .addSelect('variant.optionColor', 'variant_option_color')
      .addSelect('variant.optionSize', 'variant_option_size')
      .addSelect('variant.optionMemory', 'variant_option_memory')
      .addSelect('variant.optionStorage', 'variant_option_storage')
      .addSelect('variant.priceCents', 'variant_price_cents')
      .addSelect('variant.availableQuantity', 'variant_available_quantity')
      .where('variant.id IN (:...variantIds)', { variantIds })
      .getRawMany<CatalogRow>();
  }

  private toCurrentVariant(row: CatalogRow): CurrentVariant {
    const reviewCount = this.safeInteger(row.product_review_count);
    const ratingSum = this.safeInteger(row.product_rating_sum);
    const price = this.safeInteger(row.variant_price_cents);
    if (row.product_currency !== 'USD' || (reviewCount === 0 && ratingSum !== 0) || (reviewCount > 0 && ratingSum > reviewCount * 5)) {
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
    const sellerName = row.product_seller_name?.trim() || null;
    const brandName = row.brand_name?.trim() || null;
    return {
      variantId: row.variant_id,
      productId: row.product_id,
      slug: row.product_slug,
      name: row.product_name,
      options: { color: row.variant_option_color, size: row.variant_option_size, memory: row.variant_option_memory, storage: row.variant_option_storage },
      imageUrl: null,
      currency: 'USD',
      price,
      status: row.variant_available_quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      ratingAverage: reviewCount === 0 ? null : Math.round((ratingSum / reviewCount) * 10) / 10,
      reviewCount,
      sellerName,
      brandName,
      model: null,
      size: row.variant_option_size?.trim() || null,
      weight: null,
    };
  }

  private toUnavailableItem(entry: BrowserComparisonItem): ComparisonItemResponse {
    return {
      variantId: entry.variantId,
      productId: entry.lastKnownProductId,
      slug: entry.lastKnownSlug,
      name: entry.lastKnownName,
      options: { color: entry.lastKnownColor, size: entry.lastKnownSize, memory: entry.lastKnownMemory, storage: entry.lastKnownStorage },
      imageUrl: entry.lastKnownImageUrl,
      currency: 'USD',
      price: null,
      status: 'UNAVAILABLE',
      ratingAverage: null,
      reviewCount: null,
      sellerName: null,
      brandName: null,
      model: null,
      size: null,
      weight: null,
    };
  }

  private createComparison(browserTokenHash: Buffer, expiresAt: Date): BrowserComparison {
    return this.comparisons.create({ id: randomUUID(), browserTokenHash, expiresAt });
  }

  private createItem(comparisonId: string, variant: CurrentVariant, displayOrder: number): BrowserComparisonItem {
    return this.items.create({
      id: randomUUID(), comparisonId, variantId: variant.variantId,
      lastKnownProductId: variant.productId, lastKnownSlug: variant.slug, lastKnownName: variant.name,
      lastKnownColor: variant.options.color, lastKnownSize: variant.options.size,
      lastKnownMemory: variant.options.memory, lastKnownStorage: variant.options.storage,
      lastKnownImageUrl: variant.imageUrl, displayOrder,
    });
  }

  private async nextDisplayOrder(manager: EntityManager, comparisonId: string): Promise<number> {
    const result = await manager.getRepository(BrowserComparisonItem).createQueryBuilder('item')
      .select('COALESCE(MAX(item.displayOrder), 0)', 'max_order')
      .where('item.comparisonId = :comparisonId', { comparisonId })
      .getRawOne<{ max_order: string | number | null }>();
    return Number(result?.max_order ?? 0) + 1;
  }

  private async findForUpdate(manager: EntityManager, tokenHash: Buffer): Promise<BrowserComparison | null> {
    return manager.getRepository(BrowserComparison).createQueryBuilder('comparison')
      .addSelect('comparison.browserTokenHash')
      .where('comparison.browserTokenHash = :tokenHash', { tokenHash })
      .setLock('pessimistic_write')
      .getOne();
  }

  private hashToken(token: string): Buffer {
    return createHash('sha256').update(token, 'utf8').digest();
  }

  private createToken(): string {
    return issueComparisonToken(
      this.config.getOrThrow<string>('app.comparisonHmacSecret'),
      this.config.getOrThrow<number>('app.comparisonTokenBytes'),
    );
  }

  private isValidToken(token: string | undefined): token is string {
    return isValidComparisonToken(
      token,
      this.config.getOrThrow<string>('app.comparisonHmacSecret'),
      this.config.getOrThrow<number>('app.comparisonTokenBytes'),
    );
  }

  private expirationFromNow(): Date {
    return new Date(Date.now() + this.config.getOrThrow<number>('app.comparisonTokenMaxAgeSeconds') * 1000);
  }

  private safeInteger(value: string | number): number {
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 0) throw new CatalogApiError(500, INTERNAL_ERROR);
    return parsed;
  }

  private rethrowComparisonFailure(error: unknown): never {
    if (error instanceof CatalogApiError) throw error;
    if (error instanceof QueryFailedError) throw new CatalogApiError(503, COMPARISON_UNAVAILABLE);
    throw new CatalogApiError(500, INTERNAL_ERROR);
  }
}
