import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In } from 'typeorm';
import { ProductImageEntity } from '../catalog/entities/product-image.entity';
import { ProductVariantImageEntity } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantEntity } from '../catalog/entities/product-variant.entity';
import { BrowserWishlistItemEntity } from './entities/browser-wishlist-item.entity';
import { BrowserWishlistEntity } from './entities/browser-wishlist.entity';
import { WishlistHttpException, wishlistError } from './wishlist-error';

type WishlistStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
interface WishlistItemPayload {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  compareAtPrice: number | null;
  status: WishlistStatus;
}
export interface WishlistPayload { wishlist: { itemCount: number; items: WishlistItemPayload[] } }
interface CatalogSnapshot { variant: ProductVariantEntity; imageUrl: string | null }

@Injectable()
export class WishlistService {
  private readonly logger = new Logger(WishlistService.name);
  private readonly lifetimeMilliseconds: number;

  constructor(@InjectDataSource() private readonly dataSource: DataSource, config: ConfigService) {
    this.lifetimeMilliseconds = config.getOrThrow<number>('app.wishlistLifetimeSeconds') * 1000;
  }

  async getWishlist(tokenHash: string): Promise<{ message: string; data: WishlistPayload }> {
    let wishlist: BrowserWishlistEntity | null;
    let items: BrowserWishlistItemEntity[];
    try {
      ({ wishlist, items } = await this.dataSource.transaction(async (manager) => {
        const current = await this.findWishlist(manager, tokenHash, false);
        if (!current) return { wishlist: null, items: [] };
        if (current.expiresAt.getTime() <= Date.now()) {
          await manager.delete(BrowserWishlistEntity, { id: current.id });
          return { wishlist: null, items: [] };
        }
        return { wishlist: current, items: await this.loadItems(manager, current.id) };
      }));
    } catch {
      this.log('wishlist_read_failed');
      throw wishlistError.unavailable();
    }
    if (!wishlist || items.length === 0) return { message: 'Wishlist retrieved.', data: this.emptyPayload() };
    try {
      return { message: 'Wishlist retrieved.', data: await this.buildPayload(items) };
    } catch {
      this.log('wishlist_catalog_read_failed');
      throw wishlistError.catalogUnavailable();
    }
  }

  async save(tokenHash: string, variantId: string): Promise<{ message: string; data: { variantId: string; saved: true; itemCount: number } }> {
    try {
      const itemCount = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const wishlist = await this.getOrCreateLockedWishlist(manager, tokenHash);
        const existing = await manager.findOne(BrowserWishlistItemEntity, { where: { wishlistId: wishlist.id, variantId } });
        if (!existing) {
          const count = await manager.count(BrowserWishlistItemEntity, { where: { wishlistId: wishlist.id } });
          if (count >= 50) throw wishlistError.limitReached();
          const catalog = await this.loadPublishedCatalog(manager, variantId);
          const snapshot = this.snapshot(catalog);
          await manager.save(BrowserWishlistItemEntity, manager.create(BrowserWishlistItemEntity, {
            id: randomUUID(), wishlistId: wishlist.id, variantId, ...snapshot,
          }));
        }
        this.extendExpiry(wishlist);
        await manager.save(BrowserWishlistEntity, wishlist);
        return manager.count(BrowserWishlistItemEntity, { where: { wishlistId: wishlist.id } });
      });
      this.log('wishlist_save_succeeded');
      return { message: 'Saved to wishlist.', data: { variantId, saved: true, itemCount } };
    } catch (error: unknown) {
      this.rethrow(error, 'wishlist_save_failed');
    }
  }

  async remove(tokenHash: string, variantId: string): Promise<{ message: string; data: { variantId: string; saved: false; itemCount: number } }> {
    try {
      const itemCount = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const wishlist = await this.getOrCreateLockedWishlist(manager, tokenHash);
        await manager.delete(BrowserWishlistItemEntity, { wishlistId: wishlist.id, variantId });
        this.extendExpiry(wishlist);
        await manager.save(BrowserWishlistEntity, wishlist);
        return manager.count(BrowserWishlistItemEntity, { where: { wishlistId: wishlist.id } });
      });
      this.log('wishlist_remove_succeeded');
      return { message: 'Removed from wishlist.', data: { variantId, saved: false, itemCount } };
    } catch (error: unknown) {
      this.rethrow(error, 'wishlist_remove_failed');
    }
  }

  private async getOrCreateLockedWishlist(manager: EntityManager, tokenHash: string): Promise<BrowserWishlistEntity> {
    let wishlist = await this.findWishlist(manager, tokenHash, true);
    if (wishlist && wishlist.expiresAt.getTime() <= Date.now()) {
      await manager.delete(BrowserWishlistEntity, { id: wishlist.id });
      wishlist = null;
    }
    if (wishlist) return wishlist;
    await manager.createQueryBuilder().insert().into(BrowserWishlistEntity).values({
      id: randomUUID(), lookupTokenHash: tokenHash, expiresAt: new Date(Date.now() + this.lifetimeMilliseconds),
    }).orIgnore().execute();
    const created = await this.findWishlist(manager, tokenHash, true);
    if (!created) throw wishlistError.internal();
    return created;
  }

  private findWishlist(manager: EntityManager, tokenHash: string, lock: boolean): Promise<BrowserWishlistEntity | null> {
    const query = manager.getRepository(BrowserWishlistEntity).createQueryBuilder('wishlist')
      .addSelect('wishlist.lookupTokenHash').where('wishlist.lookupTokenHash = :tokenHash', { tokenHash });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private loadItems(manager: EntityManager, wishlistId: string): Promise<BrowserWishlistItemEntity[]> {
    return manager.find(BrowserWishlistItemEntity, { where: { wishlistId }, order: { createdAt: 'ASC', id: 'ASC' } });
  }

  private async loadPublishedCatalog(manager: EntityManager, variantId: string): Promise<CatalogSnapshot> {
    let variant: ProductVariantEntity | null;
    try {
      variant = await manager.findOne(ProductVariantEntity, { where: { id: variantId, publicationStatus: 'PUBLISHED' }, relations: { product: true } });
    } catch {
      throw wishlistError.catalogUnavailable();
    }
    if (!variant || variant.product.publicationStatus !== 'PUBLISHED') throw wishlistError.variantNotFound();
    const variantImage = await manager.findOne(ProductVariantImageEntity, { where: { variantId }, order: { displayOrder: 'ASC', id: 'ASC' } });
    const productImage = variantImage ? null : await manager.findOne(ProductImageEntity, { where: { productId: variant.productId }, order: { displayOrder: 'ASC', id: 'ASC' } });
    return { variant, imageUrl: variantImage?.url ?? productImage?.url ?? null };
  }

  private snapshot(catalog: CatalogSnapshot): Pick<BrowserWishlistItemEntity, 'lastKnownProductId' | 'lastKnownSlug' | 'lastKnownName' | 'lastKnownColor' | 'lastKnownSize' | 'lastKnownMemory' | 'lastKnownStorage' | 'lastKnownImageUrl'> {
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

  private async buildPayload(stored: BrowserWishlistItemEntity[]): Promise<WishlistPayload> {
    const variantIds = stored.map((item) => item.variantId);
    const variants = await this.dataSource.getRepository(ProductVariantEntity).find({ where: { id: In(variantIds) }, relations: { product: true } });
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
    const items = stored.map((item): WishlistItemPayload => {
      const variant = current.get(item.variantId);
      if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') return this.unavailableItem(item);
      return {
        variantId: variant.id,
        productId: variant.productId,
        slug: variant.product.slug,
        name: variant.product.name,
        options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage },
        imageUrl: firstVariantImage.get(variant.id) ?? firstProductImage.get(variant.productId) ?? item.lastKnownImageUrl,
        currency: 'USD',
        price: Number(variant.priceCents),
        compareAtPrice: variant.compareAtPriceCents === null ? null : Number(variant.compareAtPriceCents),
        status: variant.availability,
      };
    });
    return { wishlist: { itemCount: items.length, items } };
  }

  private unavailableItem(item: BrowserWishlistItemEntity): WishlistItemPayload {
    return {
      variantId: item.variantId,
      productId: item.lastKnownProductId,
      slug: item.lastKnownSlug,
      name: item.lastKnownName,
      options: { color: item.lastKnownColor, size: item.lastKnownSize, memory: item.lastKnownMemory, storage: item.lastKnownStorage },
      imageUrl: item.lastKnownImageUrl,
      currency: 'USD',
      price: null,
      compareAtPrice: null,
      status: 'UNAVAILABLE',
    };
  }

  private extendExpiry(wishlist: BrowserWishlistEntity): void {
    wishlist.expiresAt = new Date(Date.now() + this.lifetimeMilliseconds);
  }

  private emptyPayload(): WishlistPayload {
    return { wishlist: { itemCount: 0, items: [] } };
  }

  private log(event: string): void {
    this.logger.log({ event, routeFamily: 'wishlist' });
  }

  private rethrow(error: unknown, event: string): never {
    this.logger.warn({ event, routeFamily: 'wishlist', outcome: error instanceof WishlistHttpException ? 'rejected' : 'unavailable' });
    if (error instanceof WishlistHttpException) throw error;
    throw wishlistError.unavailable();
  }
}
