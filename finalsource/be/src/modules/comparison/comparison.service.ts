import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In } from 'typeorm';
import { ProductImageEntity } from '../catalog/entities/product-image.entity';
import { ProductVariantImageEntity } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantEntity } from '../catalog/entities/product-variant.entity';
import { BrowserComparisonItemEntity } from './entities/browser-comparison-item.entity';
import { BrowserComparisonEntity } from './entities/browser-comparison.entity';
import { ComparisonHttpException, comparisonError } from './comparison-error';

type ComparisonStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
interface ComparisonItemPayload {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  status: ComparisonStatus;
  ratingAverage: number | null;
  reviewCount: number | null;
  sellerName: string | null;
  brandName: string | null;
  model: string | null;
  size: string | null;
  weight: string | null;
}
export interface ComparisonPayload { comparison: { itemCount: number; items: ComparisonItemPayload[] } }
interface CatalogSnapshot { variant: ProductVariantEntity; imageUrl: string | null }

@Injectable()
export class ComparisonService {
  private readonly logger = new Logger(ComparisonService.name);
  private readonly lifetimeMilliseconds: number;

  constructor(@InjectDataSource() private readonly dataSource: DataSource, config: ConfigService) {
    this.lifetimeMilliseconds = config.getOrThrow<number>('app.comparisonLifetimeSeconds') * 1000;
  }

  async getComparison(tokenHash: string): Promise<{ message: string; data: ComparisonPayload }> {
    let items: BrowserComparisonItemEntity[];
    try {
      items = await this.dataSource.transaction(async (manager) => {
        const comparison = await this.findComparison(manager, tokenHash, false);
        if (!comparison) return [];
        if (comparison.expiresAt.getTime() <= Date.now()) {
          await manager.delete(BrowserComparisonEntity, { id: comparison.id });
          return [];
        }
        return this.loadItems(manager, comparison.id);
      });
    } catch {
      this.log('comparison_read_failed', 'unavailable');
      throw comparisonError.unavailable();
    }
    if (items.length === 0) return { message: 'Comparison retrieved.', data: this.emptyPayload() };
    try {
      return { message: 'Comparison retrieved.', data: await this.buildPayload(items) };
    } catch {
      this.log('comparison_catalog_read_failed', 'unavailable');
      throw comparisonError.catalogUnavailable();
    }
  }

  async include(tokenHash: string, variantId: string): Promise<{ message: string; data: { variantId: string; included: true; itemCount: number } }> {
    try {
      const itemCount = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const comparison = await this.getOrCreateLockedComparison(manager, tokenHash);
        const existing = await manager.findOne(BrowserComparisonItemEntity, { where: { comparisonId: comparison.id, variantId } });
        if (!existing) {
          const items = await this.loadItems(manager, comparison.id);
          if (items.length >= 3) throw comparisonError.limitReached();
          const catalog = await this.loadPublishedCatalog(manager, variantId);
          await manager.save(BrowserComparisonItemEntity, manager.create(BrowserComparisonItemEntity, {
            id: randomUUID(), comparisonId: comparison.id, variantId, position: items.length + 1, ...this.snapshot(catalog),
          }));
        }
        this.extendExpiry(comparison);
        await manager.save(BrowserComparisonEntity, comparison);
        return manager.count(BrowserComparisonItemEntity, { where: { comparisonId: comparison.id } });
      });
      this.log('comparison_include_succeeded', 'success');
      return { message: 'Added to comparison.', data: { variantId, included: true, itemCount } };
    } catch (error: unknown) {
      this.rethrow(error, 'comparison_include_failed');
    }
  }

  async remove(tokenHash: string, variantId: string): Promise<{ message: string; data: { variantId: string; included: false; itemCount: number } }> {
    try {
      const itemCount = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const comparison = await this.getOrCreateLockedComparison(manager, tokenHash);
        const existing = await manager.findOne(BrowserComparisonItemEntity, { where: { comparisonId: comparison.id, variantId } });
        if (existing) {
          await manager.remove(BrowserComparisonItemEntity, existing);
          const remaining = await this.loadItems(manager, comparison.id);
          for (const [index, item] of remaining.entries()) item.position = index + 1;
          if (remaining.length > 0) await manager.save(BrowserComparisonItemEntity, remaining);
        }
        this.extendExpiry(comparison);
        await manager.save(BrowserComparisonEntity, comparison);
        return manager.count(BrowserComparisonItemEntity, { where: { comparisonId: comparison.id } });
      });
      this.log('comparison_remove_succeeded', 'success');
      return { message: 'Removed from comparison.', data: { variantId, included: false, itemCount } };
    } catch (error: unknown) {
      this.rethrow(error, 'comparison_remove_failed');
    }
  }

  private async getOrCreateLockedComparison(manager: EntityManager, tokenHash: string): Promise<BrowserComparisonEntity> {
    let comparison = await this.findComparison(manager, tokenHash, true);
    if (comparison && comparison.expiresAt.getTime() <= Date.now()) {
      await manager.delete(BrowserComparisonEntity, { id: comparison.id });
      comparison = null;
    }
    if (comparison) return comparison;
    await manager.createQueryBuilder().insert().into(BrowserComparisonEntity).values({
      id: randomUUID(), lookupTokenHash: tokenHash, expiresAt: new Date(Date.now() + this.lifetimeMilliseconds),
    }).orIgnore().execute();
    const created = await this.findComparison(manager, tokenHash, true);
    if (!created) throw comparisonError.internal();
    return created;
  }

  private findComparison(manager: EntityManager, tokenHash: string, lock: boolean): Promise<BrowserComparisonEntity | null> {
    const query = manager.getRepository(BrowserComparisonEntity).createQueryBuilder('comparison')
      .addSelect('comparison.lookupTokenHash').where('comparison.lookupTokenHash = :tokenHash', { tokenHash });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private loadItems(manager: EntityManager, comparisonId: string): Promise<BrowserComparisonItemEntity[]> {
    return manager.find(BrowserComparisonItemEntity, { where: { comparisonId }, order: { position: 'ASC', id: 'ASC' } });
  }

  private async loadPublishedCatalog(manager: EntityManager, variantId: string): Promise<CatalogSnapshot> {
    try {
      const variant = await manager.findOne(ProductVariantEntity, {
        where: { id: variantId, publicationStatus: 'PUBLISHED' }, relations: { product: true },
      });
      if (!variant || variant.product.publicationStatus !== 'PUBLISHED') throw comparisonError.variantNotFound();
      const variantImage = await manager.findOne(ProductVariantImageEntity, { where: { variantId }, order: { displayOrder: 'ASC', id: 'ASC' } });
      const productImage = variantImage ? null : await manager.findOne(ProductImageEntity, { where: { productId: variant.productId }, order: { displayOrder: 'ASC', id: 'ASC' } });
      return { variant, imageUrl: variantImage?.url ?? productImage?.url ?? null };
    } catch (error: unknown) {
      if (error instanceof ComparisonHttpException) throw error;
      throw comparisonError.catalogUnavailable();
    }
  }

  private snapshot(catalog: CatalogSnapshot): Pick<BrowserComparisonItemEntity, 'lastKnownProductId' | 'lastKnownSlug' | 'lastKnownName' | 'lastKnownColor' | 'lastKnownSize' | 'lastKnownMemory' | 'lastKnownStorage' | 'lastKnownImageUrl'> {
    return {
      lastKnownProductId: catalog.variant.productId,
      lastKnownSlug: catalog.variant.product.slug,
      lastKnownName: catalog.variant.product.name,
      lastKnownColor: catalog.variant.color,
      lastKnownSize: catalog.variant.size,
      lastKnownMemory: catalog.variant.memory,
      lastKnownStorage: catalog.variant.storage,
      lastKnownImageUrl: catalog.imageUrl,
    };
  }

  private async buildPayload(stored: BrowserComparisonItemEntity[]): Promise<ComparisonPayload> {
    const variantIds = stored.map((item) => item.variantId);
    const variants = await this.dataSource.getRepository(ProductVariantEntity).find({
      where: { id: In(variantIds) }, relations: { product: { brand: true } },
    });
    const current = new Map(variants.map((variant) => [variant.id, variant]));
    const published = variants.filter((variant) => variant.publicationStatus === 'PUBLISHED' && variant.product.publicationStatus === 'PUBLISHED');
    const publishedIds = published.map((variant) => variant.id);
    const productIds = [...new Set(published.map((variant) => variant.productId))];
    const variantImages = publishedIds.length === 0 ? [] : await this.dataSource.getRepository(ProductVariantImageEntity).find({ where: { variantId: In(publishedIds) }, order: { displayOrder: 'ASC', id: 'ASC' } });
    const productImages = productIds.length === 0 ? [] : await this.dataSource.getRepository(ProductImageEntity).find({ where: { productId: In(productIds) }, order: { displayOrder: 'ASC', id: 'ASC' } });
    const firstVariantImage = new Map<string, string>();
    for (const image of variantImages) if (!firstVariantImage.has(image.variantId)) firstVariantImage.set(image.variantId, image.url);
    const firstProductImage = new Map<string, string>();
    for (const image of productImages) if (!firstProductImage.has(image.productId)) firstProductImage.set(image.productId, image.url);

    const items = stored.map((item): ComparisonItemPayload => {
      const variant = current.get(item.variantId);
      if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') return this.unavailableItem(item);
      const reviewCount = variant.product.reviewCount;
      return {
        variantId: variant.id,
        productId: variant.productId,
        slug: variant.product.slug,
        name: variant.product.name,
        options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage },
        imageUrl: firstVariantImage.get(variant.id) ?? firstProductImage.get(variant.productId) ?? item.lastKnownImageUrl,
        currency: 'USD',
        price: Number(variant.priceCents),
        status: variant.availability,
        ratingAverage: reviewCount === 0 ? null : Number(variant.product.ratingAverage),
        reviewCount,
        sellerName: variant.product.sellerName,
        brandName: variant.product.brand.name,
        model: variant.model,
        size: variant.size,
        weight: variant.weight,
      };
    });
    return { comparison: { itemCount: items.length, items } };
  }

  private unavailableItem(item: BrowserComparisonItemEntity): ComparisonItemPayload {
    return {
      variantId: item.variantId, productId: item.lastKnownProductId, slug: item.lastKnownSlug, name: item.lastKnownName,
      options: { color: item.lastKnownColor, size: item.lastKnownSize, memory: item.lastKnownMemory, storage: item.lastKnownStorage },
      imageUrl: item.lastKnownImageUrl, currency: 'USD', price: null, status: 'UNAVAILABLE', ratingAverage: null,
      reviewCount: null, sellerName: null, brandName: null, model: null, size: null, weight: null,
    };
  }

  private extendExpiry(comparison: BrowserComparisonEntity): void {
    comparison.expiresAt = new Date(Date.now() + this.lifetimeMilliseconds);
  }

  private emptyPayload(): ComparisonPayload {
    return { comparison: { itemCount: 0, items: [] } };
  }

  private log(event: string, outcome: 'success' | 'rejected' | 'unavailable'): void {
    this.logger.log({ event, routeFamily: 'comparison', outcome });
  }

  private rethrow(error: unknown, event: string): never {
    this.log(event, error instanceof ComparisonHttpException ? 'rejected' : 'unavailable');
    if (error instanceof ComparisonHttpException) throw error;
    throw comparisonError.unavailable();
  }
}
