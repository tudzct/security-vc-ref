import { randomBytes, randomUUID, createHash } from 'node:crypto';
import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request, Response } from 'express';
import { DataSource, In, Repository } from 'typeorm';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { BrowserWishlistItemEntity, type WishlistVariantOptions } from './entities/browser-wishlist-item.entity';
import { BrowserWishlistEntity } from './entities/browser-wishlist.entity';

const COOKIE_NAME = 'clicon_wishlist';
const WISHLIST_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_WISHLIST_VARIANTS = 50;
const EMPTY_OPTIONS: WishlistVariantOptions = { color: null, size: null, memory: null, storage: null };

export type WishlistItemStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';

export interface WishlistItemSnapshot {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: WishlistVariantOptions;
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  compareAtPrice: number | null;
  status: WishlistItemStatus;
}

export interface WishlistSnapshot {
  wishlist: {
    itemCount: number;
    items: WishlistItemSnapshot[];
  };
}

export interface WishlistOperationResponse {
  message: string;
  data: WishlistSnapshot | { variantId: string; saved: boolean; itemCount: number };
}

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(BrowserWishlistEntity) private readonly wishlists: Repository<BrowserWishlistEntity>,
    @InjectRepository(BrowserWishlistItemEntity) private readonly items: Repository<BrowserWishlistItemEntity>,
    @InjectRepository(CatalogProductVariantEntity) private readonly variants: Repository<CatalogProductVariantEntity>,
    @InjectRepository(CatalogProductImageEntity) private readonly productImages: Repository<CatalogProductImageEntity>,
    @InjectRepository(CatalogVariantImageEntity) private readonly variantImages: Repository<CatalogVariantImageEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async getWishlist(request: Request): Promise<WishlistOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) return { message: 'Wishlist retrieved.', data: { wishlist: { itemCount: 0, items: [] } } };
    try {
      const wishlist = await this.wishlists.findOne({
        where: { contextTokenHash: this.hashToken(token) },
        relations: { items: true },
      });
      if (!wishlist || wishlist.expiresAt.getTime() <= Date.now()) {
        return { message: 'Wishlist retrieved.', data: { wishlist: { itemCount: 0, items: [] } } };
      }
      const orderedItems = wishlist.items.sort((left, right) => left.position - right.position);
      const result = await this.snapshot(orderedItems);
      return { message: 'Wishlist retrieved.', data: { wishlist: { itemCount: result.length, items: result } } };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      this.rethrow(error, 'Your wishlist is temporarily unavailable. Please try again later.');
    }
  }

  async saveItem(request: Request, response: Response, variantId: string): Promise<WishlistOperationResponse> {
    const token = this.readCookieToken(request) ?? this.newToken();
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const wishlist = await this.ensureWritableWishlist(manager, token);
        const items = manager.getRepository(BrowserWishlistItemEntity);
        const existing = await items.findOne({ where: { wishlistId: wishlist.id, variantId } });
        if (existing) {
          wishlist.expiresAt = this.expiryFrom(Date.now());
          await manager.getRepository(BrowserWishlistEntity).save(wishlist);
          const itemCount = await items.count({ where: { wishlistId: wishlist.id } });
          return { itemCount, saved: true };
        }

        const current = await this.currentVariant(manager, variantId);
        if (!current) throw new NotFoundException('This product configuration is not available.');
        const itemCount = await items.count({ where: { wishlistId: wishlist.id } });
        if (itemCount >= MAX_WISHLIST_VARIANTS) {
          throw new ConflictException('Your wishlist can contain at most 50 product configurations.');
        }
        const lastPosition = await items.createQueryBuilder('item')
          .select('MAX(item.position)', 'maxPosition')
          .where('item.wishlist_id = :wishlistId', { wishlistId: wishlist.id })
          .getRawOne<{ maxPosition: number | string | null }>();
        const maxPosition = Number(lastPosition?.maxPosition ?? -1);
        if (!Number.isSafeInteger(maxPosition) || maxPosition < -1 || maxPosition >= 4_294_967_294) {
          throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
        }
        await items.save(items.create({
          wishlistId: wishlist.id,
          variantId,
          productId: current.product.id,
          slug: current.product.slug,
          name: current.product.name,
          options: this.normalizeOptions(current.variant.options),
          imageUrl: current.imageUrl,
          position: maxPosition + 1,
        }));
        wishlist.expiresAt = this.expiryFrom(Date.now());
        await manager.getRepository(BrowserWishlistEntity).save(wishlist);
        return { itemCount: itemCount + 1, saved: true };
      });
      this.setCookie(response, request, token);
      return { message: 'Saved to wishlist.', data: { variantId, ...result } };
    } catch (error: unknown) {
      this.rethrow(error, 'Your wishlist is temporarily unavailable. Please try again later.');
    }
  }

  async removeItem(request: Request, response: Response, variantId: string): Promise<WishlistOperationResponse> {
    const token = this.readCookieToken(request) ?? this.newToken();
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const wishlist = await this.ensureWritableWishlist(manager, token);
        const items = manager.getRepository(BrowserWishlistItemEntity);
        const existing = await items.findOne({ where: { wishlistId: wishlist.id, variantId } });
        if (existing) await items.remove(existing);
        wishlist.expiresAt = this.expiryFrom(Date.now());
        await manager.getRepository(BrowserWishlistEntity).save(wishlist);
        const itemCount = await items.count({ where: { wishlistId: wishlist.id } });
        return { itemCount, saved: false };
      });
      this.setCookie(response, request, token);
      return { message: 'Removed from wishlist.', data: { variantId, ...result } };
    } catch (error: unknown) {
      this.rethrow(error, 'Your wishlist is temporarily unavailable. Please try again later.');
    }
  }

  private async ensureWritableWishlist(
    manager: ReturnType<DataSource['createEntityManager']>,
    token: string,
  ): Promise<BrowserWishlistEntity> {
    const repository = manager.getRepository(BrowserWishlistEntity);
    const hash = this.hashToken(token);
    await repository.createQueryBuilder().insert().into(BrowserWishlistEntity).values({
      id: randomUUID(), contextTokenHash: hash, expiresAt: this.expiryFrom(Date.now()),
    }).orIgnore().execute();
    let wishlist = await repository.createQueryBuilder('wishlist')
      .where('wishlist.context_token_hash = :hash', { hash })
      .setLock('pessimistic_write')
      .getOne();
    if (!wishlist) throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
    if (wishlist.expiresAt.getTime() <= Date.now()) {
      await repository.delete({ id: wishlist.id });
      wishlist = repository.create({ id: randomUUID(), contextTokenHash: hash, expiresAt: this.expiryFrom(Date.now()) });
      wishlist = await repository.save(wishlist);
    }
    return wishlist;
  }

  private async currentVariant(
    manager: ReturnType<DataSource['createEntityManager']>,
    variantId: string,
  ): Promise<{ variant: CatalogProductVariantEntity; product: CatalogProductEntity; imageUrl: string | null } | null> {
    const variant = await manager.getRepository(CatalogProductVariantEntity).findOne({
      where: { id: variantId }, relations: { product: true },
    });
    if (!variant?.isPublished || !variant.product?.isPublished) return null;
    const variantImage = await manager.getRepository(CatalogVariantImageEntity).findOne({
      where: { variantId }, order: { sortOrder: 'ASC', imageId: 'ASC' },
    });
    const productImage = variantImage ? null : await manager.getRepository(CatalogProductImageEntity).findOne({
      where: { productId: variant.productId }, order: { sortOrder: 'ASC', imageId: 'ASC' },
    });
    return {
      variant,
      product: variant.product,
      imageUrl: variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? null,
    };
  }

  private async snapshot(lines: BrowserWishlistItemEntity[]): Promise<WishlistItemSnapshot[]> {
    if (lines.length === 0) return [];
    const variantIds = lines.map((line) => line.variantId);
    try {
      const variants = await this.variants.find({ where: { id: In(variantIds) }, relations: { product: true } });
      const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
      const variantImages = await this.variantImages.find({
        where: { variantId: In(variantIds) }, order: { sortOrder: 'ASC', imageId: 'ASC' },
      });
      const variantImageMap = new Map<string, string>();
      for (const image of variantImages) if (!variantImageMap.has(image.variantId)) variantImageMap.set(image.variantId, image.url);
      const availableProducts = variants.filter((variant) => variant.isPublished && variant.product?.isPublished);
      const productIds = [...new Set(availableProducts.map((variant) => variant.productId))];
      const productImages = productIds.length > 0 ? await this.productImages.find({
        where: { productId: In(productIds) }, order: { sortOrder: 'ASC', imageId: 'ASC' },
      }) : [];
      const productImageMap = new Map<string, string>();
      for (const image of productImages) if (!productImageMap.has(image.productId)) productImageMap.set(image.productId, image.url);

      return lines.map((line) => {
        const variant = variantMap.get(line.variantId);
        const product = variant?.product;
        if (!variant || !product || !variant.isPublished || !product.isPublished) {
          return {
            variantId: line.variantId, productId: line.productId, slug: line.slug, name: line.name,
            options: this.normalizeOptions(line.options), imageUrl: line.imageUrl, currency: 'USD',
            price: null, compareAtPrice: null, status: 'UNAVAILABLE',
          };
        }
        const price = this.toApiCents(variant.price);
        const compareAtPrice = variant.compareAtPrice === null ? null : this.toApiCents(variant.compareAtPrice);
        const outOfStock = variant.availability !== 'IN_STOCK' || variant.inventoryQuantity < 1;
        return {
          variantId: line.variantId, productId: product.id, slug: product.slug, name: product.name,
          options: this.normalizeOptions(variant.options),
          imageUrl: variantImageMap.get(variant.id) ?? productImageMap.get(product.id) ?? product.imageUrl ?? line.imageUrl,
          currency: 'USD', price, compareAtPrice, status: outOfStock ? 'OUT_OF_STOCK' : 'IN_STOCK',
        };
      });
    } catch (error: unknown) {
      this.rethrow(error, 'The product catalog is temporarily unavailable. Please try again later.');
    }
  }

  private normalizeOptions(value: unknown): WishlistVariantOptions {
    const record = typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
    const textOrNull = (key: string): string | null => typeof record[key] === 'string' && record[key].length > 0 ? record[key] : null;
    return { color: textOrNull('color'), size: textOrNull('size'), memory: textOrNull('memory'), storage: textOrNull('storage') };
  }

  private toApiCents(value: string): number {
    const cents = Number(value);
    if (!Number.isSafeInteger(cents) || cents < 0) {
      throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
    }
    return cents;
  }

  private readCookieToken(request: Request): string | null {
    const header = request.headers.cookie;
    if (!header) return null;
    const cookie = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(COOKIE_NAME + '='));
    if (!cookie) return null;
    const token = cookie.slice(COOKIE_NAME.length + 1);
    return /^[A-Za-z0-9_-]{40,64}$/.test(token) ? token : null;
  }

  private newToken(): string {
    return randomBytes(32).toString('base64url');
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private setCookie(response: Response, request: Request, token: string): void {
    response.cookie(COOKIE_NAME, token, {
      httpOnly: true, sameSite: 'lax', secure: request.secure, path: '/api/v1', maxAge: WISHLIST_LIFETIME_MS,
    });
  }

  private expiryFrom(milliseconds: number): Date {
    return new Date(milliseconds + WISHLIST_LIFETIME_MS);
  }

  private rethrow(error: unknown, databaseMessage: string): never {
    if (error instanceof HttpException) throw error;
    const candidate = typeof error === 'object' && error !== null
      ? error as { code?: unknown; driverError?: { code?: unknown } }
      : {};
    const nestedCode = candidate.driverError?.code;
    const code = typeof candidate.code === 'string' ? candidate.code : typeof nestedCode === 'string' ? nestedCode : '';
    if (['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ER_CON_COUNT_ERROR'].includes(code)) {
      throw new ServiceUnavailableException(databaseMessage);
    }
    throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
  }
}
