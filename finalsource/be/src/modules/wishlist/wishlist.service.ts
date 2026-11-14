import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, QueryFailedError, Repository } from 'typeorm';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { WishlistItemEntity } from './entities/wishlist-item.entity';
import { WishlistEntity } from './entities/wishlist.entity';
import { WishlistError } from './wishlist-error';

const wishlistLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
type Options = { color: string | null; size: string | null; memory: string | null; storage: string | null };
type CatalogItem = { variantId: string; productId: string; slug: string; name: string; options: Options; imageUrl: string | null; price: number; compareAtPrice: number | null; status: 'IN_STOCK' | 'OUT_OF_STOCK' };
type WishlistLine = { variantId: string; productId: string; slug: string; name: string; options: Options; imageUrl: string | null; currency: 'USD'; price: number | null; compareAtPrice: number | null; status: 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE' };
type ReadResult = { message: string; data: { wishlist: { itemCount: number; items: WishlistLine[] } } };
type MutationResult = { message: string; data: { variantId: string; saved: boolean; itemCount: number }; browserToken: string };

@Injectable()
export class WishlistService {
  constructor(private readonly dataSource: DataSource, @InjectRepository(WishlistEntity) private readonly wishlists: Repository<WishlistEntity>) {}

  async getWishlist(browserToken: string | null): Promise<ReadResult> {
    try {
      const wishlist = await this.findWishlist(this.wishlists.manager, browserToken, false);
      if (!wishlist || wishlist.expiresAt.getTime() <= Date.now()) return emptyWishlist();
      const items = await this.wishlists.manager.getRepository(WishlistItemEntity).find({ where: { wishlistId: wishlist.id }, order: { id: 'ASC' } });
      const lines: WishlistLine[] = [];
      for (const item of items) {
        const catalog = await this.loadCatalog(this.wishlists.manager, item.variantId);
        lines.push(catalog ? { ...catalog, currency: 'USD' } : unavailableLine(item));
      }
      return { message: 'Wishlist retrieved.', data: { wishlist: { itemCount: lines.length, items: lines } } };
    } catch (error: unknown) { throw this.mapFailure(error); }
  }

  async saveItem(browserToken: string | null, variantId: string): Promise<MutationResult> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const resolved = await this.resolveForMutation(manager, browserToken);
        const items = manager.getRepository(WishlistItemEntity);
        const existing = await items.findOneBy({ wishlistId: resolved.wishlist.id, variantId });
        if (!existing) {
          if (await items.countBy({ wishlistId: resolved.wishlist.id }) >= 50) throw wishlistLimitReached();
          const catalog = await this.loadCatalog(manager, variantId);
          if (!catalog) throw variantNotFound();
          await items.save(items.create({ wishlistId: resolved.wishlist.id, variantId, productId: catalog.productId, slug: catalog.slug, name: catalog.name, color: catalog.options.color, size: catalog.options.size, memory: catalog.options.memory, storage: catalog.options.storage, imageUrl: catalog.imageUrl }));
        }
        resolved.wishlist.expiresAt = expiresFromNow();
        await manager.save(resolved.wishlist);
        const itemCount = await items.countBy({ wishlistId: resolved.wishlist.id });
        return { message: 'Saved to wishlist.', data: { variantId, saved: true, itemCount }, browserToken: resolved.token };
      });
    } catch (error: unknown) { throw this.mapFailure(error); }
  }

  async removeItem(browserToken: string | null, variantId: string): Promise<MutationResult> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const resolved = await this.resolveForMutation(manager, browserToken);
        const items = manager.getRepository(WishlistItemEntity);
        await items.delete({ wishlistId: resolved.wishlist.id, variantId });
        resolved.wishlist.expiresAt = expiresFromNow();
        await manager.save(resolved.wishlist);
        const itemCount = await items.countBy({ wishlistId: resolved.wishlist.id });
        return { message: 'Removed from wishlist.', data: { variantId, saved: false, itemCount }, browserToken: resolved.token };
      });
    } catch (error: unknown) { throw this.mapFailure(error); }
  }

  private async resolveForMutation(manager: EntityManager, token: string | null): Promise<{ wishlist: WishlistEntity; token: string }> {
    const current = await this.findWishlist(manager, token, true);
    if (current) {
      if (current.expiresAt.getTime() <= Date.now()) await manager.getRepository(WishlistItemEntity).delete({ wishlistId: current.id });
      return { wishlist: current, token: token as string };
    }
    const newToken = randomBytes(32).toString('base64url');
    const wishlist = manager.getRepository(WishlistEntity).create({ id: randomUUID(), tokenDigest: digestToken(newToken), expiresAt: expiresFromNow() });
    await manager.save(wishlist);
    return { wishlist, token: newToken };
  }

  private async findWishlist(manager: EntityManager, token: string | null, lock: boolean): Promise<WishlistEntity | null> {
    if (!token || !tokenPattern.test(token)) return null;
    const query = manager.getRepository(WishlistEntity).createQueryBuilder('wishlist').addSelect('wishlist.tokenDigest').where('wishlist.tokenDigest = :digest', { digest: digestToken(token) });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private async loadCatalog(manager: EntityManager, variantId: string): Promise<CatalogItem | null> {
    try {
      const variant = await manager.getRepository(CatalogProductVariantEntity).findOne({ where: { id: variantId }, relations: { images: true, product: { images: true } } });
      if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') return null;
      const variantImage = [...variant.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
      const productImage = [...variant.product.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
      return { variantId: variant.id, productId: variant.product.id, slug: variant.product.slug, name: variant.product.name, options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage }, imageUrl: variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? null, price: decimalToCents(variant.priceAmount), compareAtPrice: variant.compareAtPriceAmount === null ? null : decimalToCents(variant.compareAtPriceAmount), status: variant.availability };
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) throw catalogUnavailable();
      throw error;
    }
  }

  private mapFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) return wishlistUnavailable();
    return new WishlistError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }
}

function unavailableLine(item: WishlistItemEntity): WishlistLine { return { variantId: item.variantId, productId: item.productId, slug: item.slug, name: item.name, options: { color: item.color, size: item.size, memory: item.memory, storage: item.storage }, imageUrl: item.imageUrl, currency: 'USD', price: null, compareAtPrice: null, status: 'UNAVAILABLE' }; }
function emptyWishlist(): ReadResult { return { message: 'Wishlist retrieved.', data: { wishlist: { itemCount: 0, items: [] } } }; }
function digestToken(token: string): Buffer { return createHash('sha256').update(token).digest(); }
function expiresFromNow(): Date { return new Date(Date.now() + wishlistLifetimeMs); }
function decimalToCents(value: string): number { const [whole, fraction = ''] = value.split('.'); return Number(BigInt(whole) * 100n + BigInt(`${fraction}00`.slice(0, 2))); }
function variantNotFound(): WishlistError { return new WishlistError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'); }
function wishlistLimitReached(): WishlistError { return new WishlistError(HttpStatus.CONFLICT, 'WISHLIST_LIMIT_REACHED', 'Your wishlist can contain at most 50 product configurations.'); }
function catalogUnavailable(): WishlistError { return new WishlistError(HttpStatus.SERVICE_UNAVAILABLE, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'); }
function wishlistUnavailable(): WishlistError { return new WishlistError(HttpStatus.SERVICE_UNAVAILABLE, 'WISHLIST_UNAVAILABLE', 'Your wishlist is temporarily unavailable. Please try again later.'); }
