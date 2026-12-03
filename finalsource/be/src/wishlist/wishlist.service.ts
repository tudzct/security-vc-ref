import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In, QueryFailedError, Repository } from 'typeorm';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { BrowserWishlistItem } from './entities/browser-wishlist-item.entity';
import { BrowserWishlist } from './entities/browser-wishlist.entity';

const CATALOG_UNAVAILABLE = 'The product catalog is temporarily unavailable. Please try again later.';
const WISHLIST_UNAVAILABLE = 'Your wishlist is temporarily unavailable. Please try again later.';
const VARIANT_NOT_FOUND = 'This product configuration is not available.';
const WISHLIST_LIMIT_REACHED = 'Your wishlist can contain at most 50 product configurations.';
const INTERNAL_ERROR = 'Unable to complete your request. Please try again later.';
const MAX_ITEMS = 50;
const TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

type Availability = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';

interface CatalogRow {
  variant_id: string;
  product_id: string;
  variant_status: string;
  product_status: string;
  product_slug: string;
  product_name: string;
  product_currency: string;
  product_price_cents: string;
  product_compare_at_price_cents: string | null;
  product_image_url: string;
  variant_option_color: string | null;
  variant_option_size: string | null;
  variant_option_memory: string | null;
  variant_option_storage: string | null;
  variant_price_cents: string;
  variant_compare_at_price_cents: string | null;
  variant_available_quantity: number;
}

interface CurrentVariant {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  currency: string;
  price: number;
  compareAtPrice: number | null;
  status: Exclude<Availability, 'UNAVAILABLE'>;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
}

export interface WishlistItemResponse {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  compareAtPrice: number | null;
  status: Availability;
}

export interface WishlistResponse {
  itemCount: number;
  items: WishlistItemResponse[];
}

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(BrowserWishlist) private readonly wishlists: Repository<BrowserWishlist>,
    @InjectRepository(BrowserWishlistItem) private readonly items: Repository<BrowserWishlistItem>,
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(ProductVariant) private readonly variants: Repository<ProductVariant>,
    @InjectRepository(ProductImage) private readonly productImages: Repository<ProductImage>,
    @InjectRepository(ProductVariantImage) private readonly variantImages: Repository<ProductVariantImage>,
    private readonly dataSource: DataSource,
  ) {}

  async getWishlist(browserToken?: string): Promise<{ wishlist: WishlistResponse; browserToken?: string }> {
    let token = this.isValidToken(browserToken) ? browserToken : this.createToken();
    let tokenWasIssued = !this.isValidToken(browserToken);
    try {
      const wishlist = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const repository = manager.getRepository(BrowserWishlist);
        let record = await this.findForUpdate(manager, this.hashToken(token));
        if (record && record.expiresAt.getTime() <= Date.now()) {
          await repository.remove(record);
          record = null;
        }
        if (!record) {
          token = this.createToken();
          tokenWasIssued = true;
          record = await repository.save(this.createWishlist(this.hashToken(token), new Date(Date.now() + TOKEN_MAX_AGE_SECONDS * 1000)));
        }
        const entries = await manager.getRepository(BrowserWishlistItem).find({
          where: { wishlistId: record.id },
          order: { displayOrder: 'ASC', id: 'ASC' },
        });
        return { wishlistId: record.id, entries };
      });
      const itemResponses = await this.resolveDisplayItems(wishlist.entries);
      return { wishlist: { itemCount: itemResponses.length, items: itemResponses }, ...(tokenWasIssued ? { browserToken: token } : {}) };
    } catch (error) {
      this.rethrowWishlistFailure(error);
    }
  }

  async saveVariant(browserToken: string | undefined, variantId: string): Promise<{ browserToken: string; itemCount: number }> {
    let token = this.isValidToken(browserToken) ? browserToken : this.createToken();
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const wishlistRepository = manager.getRepository(BrowserWishlist);
        const itemRepository = manager.getRepository(BrowserWishlistItem);
        let wishlist = await this.findForUpdate(manager, this.hashToken(token));
        if (wishlist && wishlist.expiresAt.getTime() <= Date.now()) {
          await wishlistRepository.remove(wishlist);
          wishlist = null;
          token = this.createToken();
        }

        if (wishlist) {
          const existing = await itemRepository.findOne({ where: { wishlistId: wishlist.id, variantId } });
          if (existing) {
            wishlist.expiresAt = this.expirationFromNow();
            await wishlistRepository.save(wishlist);
            const itemCount = await itemRepository.count({ where: { wishlistId: wishlist.id } });
            return { browserToken: token, itemCount };
          }
        }

        const current = await this.findPublishedVariant(manager, variantId);
        if (!current) throw new CatalogApiError(404, VARIANT_NOT_FOUND);
        if (!wishlist) {
          wishlist = this.createWishlist(this.hashToken(token), this.expirationFromNow());
          wishlist = await wishlistRepository.save(wishlist);
        }
        const itemCount = await itemRepository.count({ where: { wishlistId: wishlist.id } });
        if (itemCount >= MAX_ITEMS) throw new CatalogApiError(409, WISHLIST_LIMIT_REACHED);
        const displayOrder = await this.nextDisplayOrder(manager, wishlist.id);
        await itemRepository.save(this.createItem(wishlist.id, current, displayOrder));
        wishlist.expiresAt = this.expirationFromNow();
        await wishlistRepository.save(wishlist);
        return { browserToken: token, itemCount: itemCount + 1 };
      });
    } catch (error) {
      this.rethrowWishlistFailure(error);
    }
  }

  async removeVariant(browserToken: string | undefined, variantId: string): Promise<{ browserToken: string; itemCount: number }> {
    let token = this.isValidToken(browserToken) ? browserToken : this.createToken();
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const wishlistRepository = manager.getRepository(BrowserWishlist);
        const itemRepository = manager.getRepository(BrowserWishlistItem);
        let wishlist = await this.findForUpdate(manager, this.hashToken(token));
        if (wishlist && wishlist.expiresAt.getTime() <= Date.now()) {
          await wishlistRepository.remove(wishlist);
          wishlist = null;
          token = this.createToken();
        }
        if (!wishlist) {
          wishlist = this.createWishlist(this.hashToken(token), this.expirationFromNow());
          wishlist = await wishlistRepository.save(wishlist);
        }
        const item = await itemRepository.findOne({ where: { wishlistId: wishlist.id, variantId } });
        if (item) await itemRepository.remove(item);
        wishlist.expiresAt = this.expirationFromNow();
        await wishlistRepository.save(wishlist);
        const itemCount = await itemRepository.count({ where: { wishlistId: wishlist.id } });
        return { browserToken: token, itemCount };
      });
    } catch (error) {
      this.rethrowWishlistFailure(error);
    }
  }

  private async resolveDisplayItems(entries: BrowserWishlistItem[]): Promise<WishlistItemResponse[]> {
    if (entries.length === 0) return [];
    try {
      const variantIds = [...new Set(entries.map((entry) => entry.variantId))];
      const rows = await this.catalogRows(this.variants, variantIds);
      const currentById = new Map<string, CurrentVariant>();
      for (const row of rows) {
        if (row.product_status !== 'PUBLISHED' || row.variant_status !== 'PUBLISHED') continue;
        currentById.set(row.variant_id, this.toCurrentVariant(row, null));
      }
      const current = [...currentById.values()];
      const [variantImages, productImageRows] = current.length === 0 ? [[], []] : await Promise.all([
        this.variantImages.find({ where: { variantId: In(current.map((item) => item.variantId)) }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.productImages.find({ where: { productId: In([...new Set(current.map((item) => item.productId))]) }, order: { displayOrder: 'ASC', id: 'ASC' } }),
      ]);
      const variantImageById = new Map<string, string>();
      for (const image of variantImages) if (!variantImageById.has(image.variantId)) variantImageById.set(image.variantId, image.imageUrl);
      const productImageById = new Map<string, string>();
      for (const image of productImageRows) if (!productImageById.has(image.productId)) productImageById.set(image.productId, image.imageUrl);
      for (const item of current) item.imageUrl = variantImageById.get(item.variantId) ?? productImageById.get(item.productId) ?? null;
      return entries.map((entry) => {
        const live = currentById.get(entry.variantId);
        if (!live) return this.toUnavailableItem(entry);
        return {
          variantId: live.variantId,
          productId: live.productId,
          slug: live.slug,
          name: live.name,
          options: live.options,
          imageUrl: live.imageUrl,
          currency: 'USD',
          price: live.price,
          compareAtPrice: live.compareAtPrice,
          status: live.status,
        };
      });
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  private async findPublishedVariant(manager: EntityManager, variantId: string): Promise<CurrentVariant | null> {
    try {
      const row = await this.catalogRows(manager.getRepository(ProductVariant), [variantId]).then((rows) => rows[0] ?? null);
      if (!row || row.product_status !== 'PUBLISHED' || row.variant_status !== 'PUBLISHED') return null;
      const images = await manager.getRepository(ProductVariantImage).find({
        where: { variantId }, order: { displayOrder: 'ASC', id: 'ASC' }, take: 1,
      });
      const productImages = images.length === 0 ? await manager.getRepository(ProductImage).find({
        where: { productId: row.product_id }, order: { displayOrder: 'ASC', id: 'ASC' }, take: 1,
      }) : [];
      const current = this.toCurrentVariant(row, images[0]?.imageUrl ?? productImages[0]?.imageUrl ?? null);
      return current;
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  private async catalogRows(repository: Repository<ProductVariant>, variantIds: string[]): Promise<CatalogRow[]> {
    if (variantIds.length === 0) return [];
    return repository.createQueryBuilder('variant')
      .innerJoin(Product, 'product', 'product.id = variant.productId')
      .select('variant.id', 'variant_id')
      .addSelect('variant.productId', 'product_id')
      .addSelect('variant.publicationStatus', 'variant_status')
      .addSelect('product.publicationStatus', 'product_status')
      .addSelect('product.slug', 'product_slug')
      .addSelect('product.name', 'product_name')
      .addSelect('product.currency', 'product_currency')
      .addSelect('product.priceCents', 'product_price_cents')
      .addSelect('product.compareAtPriceCents', 'product_compare_at_price_cents')
      .addSelect('product.imageUrl', 'product_image_url')
      .addSelect('variant.optionColor', 'variant_option_color')
      .addSelect('variant.optionSize', 'variant_option_size')
      .addSelect('variant.optionMemory', 'variant_option_memory')
      .addSelect('variant.optionStorage', 'variant_option_storage')
      .addSelect('variant.priceCents', 'variant_price_cents')
      .addSelect('variant.compareAtPriceCents', 'variant_compare_at_price_cents')
      .addSelect('variant.availableQuantity', 'variant_available_quantity')
      .where('variant.id IN (:...variantIds)', { variantIds })
      .getRawMany<CatalogRow>();
  }

  private toCurrentVariant(row: CatalogRow, imageUrl: string | null): CurrentVariant {
    const price = this.safeInteger(row.variant_price_cents);
    const rawCompare = row.variant_compare_at_price_cents === null ? null : this.safeInteger(row.variant_compare_at_price_cents);
    const compareAtPrice = rawCompare !== null && rawCompare > price ? rawCompare : null;
    if (row.product_currency !== 'USD') throw new CatalogApiError(500, INTERNAL_ERROR);
    return {
      variantId: row.variant_id,
      productId: row.product_id,
      slug: row.product_slug,
      name: row.product_name,
      currency: row.product_currency,
      price,
      compareAtPrice,
      status: row.variant_available_quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      options: {
        color: row.variant_option_color,
        size: row.variant_option_size,
        memory: row.variant_option_memory,
        storage: row.variant_option_storage,
      },
      imageUrl,
    };
  }

  private toUnavailableItem(entry: BrowserWishlistItem): WishlistItemResponse {
    return {
      variantId: entry.variantId,
      productId: entry.lastKnownProductId,
      slug: entry.lastKnownSlug,
      name: entry.lastKnownName,
      options: { color: entry.lastKnownColor, size: entry.lastKnownSize, memory: entry.lastKnownMemory, storage: entry.lastKnownStorage },
      imageUrl: entry.lastKnownImageUrl,
      currency: 'USD',
      price: null,
      compareAtPrice: null,
      status: 'UNAVAILABLE',
    };
  }

  private createWishlist(browserTokenHash: Buffer, expiresAt: Date): BrowserWishlist {
    return this.wishlists.create({ id: randomUUID(), browserTokenHash, expiresAt });
  }

  private createItem(wishlistId: string, variant: CurrentVariant, displayOrder: string): BrowserWishlistItem {
    return this.items.create({
      id: randomUUID(), wishlistId, variantId: variant.variantId,
      lastKnownProductId: variant.productId, lastKnownSlug: variant.slug, lastKnownName: variant.name,
      lastKnownColor: variant.options.color, lastKnownSize: variant.options.size,
      lastKnownMemory: variant.options.memory, lastKnownStorage: variant.options.storage,
      lastKnownImageUrl: variant.imageUrl, displayOrder,
    });
  }

  private async nextDisplayOrder(manager: EntityManager, wishlistId: string): Promise<string> {
    const result = await manager.getRepository(BrowserWishlistItem).createQueryBuilder('item')
      .select('COALESCE(MAX(item.displayOrder), 0)', 'max_order')
      .where('item.wishlistId = :wishlistId', { wishlistId })
      .getRawOne<{ max_order: string | null }>();
    return String(BigInt(result?.max_order ?? '0') + 1n);
  }

  private async findForUpdate(manager: EntityManager, tokenHash: Buffer): Promise<BrowserWishlist | null> {
    return manager.getRepository(BrowserWishlist).createQueryBuilder('wishlist')
      .addSelect('wishlist.browserTokenHash')
      .where('wishlist.browserTokenHash = :tokenHash', { tokenHash })
      .setLock('pessimistic_write')
      .getOne();
  }

  private hashToken(token: string): Buffer {
    return createHash('sha256').update(token, 'utf8').digest();
  }

  private createToken(): string {
    return randomBytes(32).toString('base64url');
  }

  private isValidToken(token: string | undefined): token is string {
    return typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token);
  }

  private expirationFromNow(): Date {
    return new Date(Date.now() + TOKEN_MAX_AGE_SECONDS * 1000);
  }

  private safeInteger(value: string): number {
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 0) throw new CatalogApiError(500, INTERNAL_ERROR);
    return parsed;
  }

  private rethrowWishlistFailure(error: unknown): never {
    if (error instanceof CatalogApiError) throw error;
    if (error instanceof QueryFailedError) throw new CatalogApiError(503, WISHLIST_UNAVAILABLE);
    throw new CatalogApiError(500, INTERNAL_ERROR);
  }
}
