import { randomBytes, randomUUID, createHash } from 'node:crypto';
import {
  ConflictException,
  BadRequestException,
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
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { BrowserCartItemEntity, type CartVariantOptions } from './entities/browser-cart-item.entity';
import { BrowserCartEntity } from './entities/browser-cart.entity';

const COOKIE_NAME = 'clicon_cart';
const CART_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_CART_VARIANTS = 50;
const EMPTY_OPTIONS: CartVariantOptions = { color: null, size: null, memory: null, storage: null };

type CartItemStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE';

export interface CartItemSnapshot {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: CartVariantOptions;
  imageUrl: string | null;
  quantity: number;
  maxQuantity: number;
  status: CartItemStatus;
  unitPrice: number | null;
  compareAtPrice: number | null;
  lineTotal: number | null;
}

export interface CartSnapshot {
  cart: {
    revision: number;
    currency: 'USD';
    items: CartItemSnapshot[];
    itemCount: number;
    totals: {
      subtotal: number | null;
      discount: 0;
      shipping: null;
      tax: null;
      estimatedTotal: number | null;
      isFinal: false;
    };
    eligibleForCheckout: boolean;
  };
}

export interface CartOperationResponse {
  message: string;
  data: CartSnapshot;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(BrowserCartEntity) private readonly carts: Repository<BrowserCartEntity>,
    @InjectRepository(CatalogProductVariantEntity) private readonly variants: Repository<CatalogProductVariantEntity>,
    @InjectRepository(CatalogProductImageEntity) private readonly productImages: Repository<CatalogProductImageEntity>,
    @InjectRepository(CatalogVariantImageEntity) private readonly variantImages: Repository<CatalogVariantImageEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async getCart(request: Request, response: Response): Promise<CartOperationResponse> {
    let token = this.readCookieToken(request) ?? this.newToken();
    let shouldSetCookie = false;
    try {
      let cart = token
        ? await this.carts.findOne({ where: { contextTokenHash: this.hashToken(token) }, relations: { items: true } })
        : null;
      if (cart && cart.expiresAt.getTime() <= Date.now()) {
        await this.carts.remove(cart);
        cart = null;
        token = this.newToken();
        shouldSetCookie = true;
      }
      if (!cart) {
        cart = await this.carts.save(this.carts.create({
          id: randomUUID(),
          contextTokenHash: this.hashToken(token),
          revision: 0,
          expiresAt: this.expiryFrom(Date.now()),
          items: [],
        }));
        cart.items = [];
        shouldSetCookie = true;
      }
      this.setCookie(response, request, token);
      cart.items.sort((left, right) => left.position - right.position);
      return { message: 'Cart retrieved.', data: await this.snapshot(cart, cart.items) };
    } catch (error: unknown) {
      this.rethrow(error, 'Your cart is temporarily unavailable. Please try again later.');
    }
  }

  async addItem(request: Request, response: Response, dto: AddCartItemDto): Promise<CartOperationResponse> {
    let token = this.readCookieToken(request) ?? this.newToken();
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const carts = manager.getRepository(BrowserCartEntity);
        const items = manager.getRepository(BrowserCartItemEntity);
        let cart = await carts.createQueryBuilder('cart')
          .where('cart.context_token_hash = :hash', { hash: this.hashToken(token) })
          .setLock('pessimistic_write')
          .getOne();
        if (cart && cart.expiresAt.getTime() <= Date.now()) {
          await carts.remove(cart);
          cart = null;
        }
        if (!cart) {
          if (dto.expectedRevision !== 0) throw this.cartChanged();
          cart = await carts.save(carts.create({
            id: randomUUID(),
            contextTokenHash: this.hashToken(token),
            revision: 0,
            expiresAt: this.expiryFrom(Date.now()),
          }));
        }
        if (cart.revision !== dto.expectedRevision) throw this.cartChanged();
        const currentItems = await items.find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        const existing = currentItems.find((item) => item.variantId === dto.variantId);
        if (!existing && currentItems.length >= MAX_CART_VARIANTS) {
          throw new ConflictException('Your cart can contain at most 50 product configurations.');
        }
        const variantData = await this.currentVariant(manager, dto.variantId);
        if (!variantData) throw new NotFoundException('This product configuration is not available.');
        const nextQuantity = (existing?.quantity ?? 0) + dto.quantity;
        const purchasableLimit = Math.min(variantData.variant.maxQuantity, variantData.variant.inventoryQuantity);
        if (variantData.variant.availability !== 'IN_STOCK' || purchasableLimit < 1 || nextQuantity > purchasableLimit) {
          throw new ConflictException('The requested quantity is not available. Review your cart.');
        }
        const line = existing ?? items.create({
          cartId: cart.id,
          variantId: dto.variantId,
          position: currentItems.length === 0 ? 0 : Math.max(...currentItems.map((item) => item.position)) + 1,
        });
        this.applyCurrentIdentity(line, variantData);
        line.quantity = nextQuantity;
        await items.save(line);
        cart.revision += 1;
        cart.expiresAt = this.expiryFrom(Date.now());
        cart = await carts.save(cart);
        const savedItems = await items.find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        return { cart, items: savedItems };
      });
      this.setCookie(response, request, token);
      return { message: 'Added to cart.', data: await this.snapshot(result.cart, result.items) };
    } catch (error: unknown) {
      this.rethrow(error, 'Your cart is temporarily unavailable. Please try again later.');
    }
  }

  async updateCart(request: Request, response: Response, dto: UpdateCartDto): Promise<CartOperationResponse> {
    const cookieToken = this.readCookieToken(request);
    const token = cookieToken ?? this.newToken();
    let shouldSetCookie = cookieToken === null;
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const carts = manager.getRepository(BrowserCartEntity);
        const items = manager.getRepository(BrowserCartItemEntity);
        let cart = await carts.createQueryBuilder('cart')
          .where('cart.context_token_hash = :hash', { hash: this.hashToken(token) })
          .setLock('pessimistic_write')
          .getOne();
        if (cart && cart.expiresAt.getTime() <= Date.now()) {
          await carts.remove(cart);
          cart = null;
          shouldSetCookie = true;
        }
        if (!cart) {
          if (dto.expectedRevision !== 0) throw this.cartChanged();
          shouldSetCookie = true;
          cart = await carts.save(carts.create({
            id: randomUUID(),
            contextTokenHash: this.hashToken(token),
            revision: 0,
            expiresAt: this.expiryFrom(Date.now()),
          }));
        }
        if (cart.revision !== dto.expectedRevision) throw this.cartChanged();
        const currentItems = await items.find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        const currentById = new Map(currentItems.map((item) => [item.variantId, item]));
        const resolved: BrowserCartItemEntity[] = [];
        for (const requested of dto.items) {
          const line = currentById.get(requested.variantId);
          if (!line) throw new BadRequestException('Please correct the highlighted fields.');
          const variantData = await this.currentVariant(manager, requested.variantId);
          if (!variantData) throw new NotFoundException('This product configuration is not available.');
          const purchasableLimit = Math.min(variantData.variant.maxQuantity, variantData.variant.inventoryQuantity);
          if (variantData.variant.availability !== 'IN_STOCK' || purchasableLimit < 1 || requested.quantity > purchasableLimit) {
            throw new ConflictException('The requested quantity is not available. Review your cart.');
          }
          this.applyCurrentIdentity(line, variantData);
          line.quantity = requested.quantity;
          resolved.push(line);
        }
        const retainedIds = new Set(dto.items.map((item) => item.variantId));
        const removed = currentItems.filter((item) => !retainedIds.has(item.variantId));
        if (removed.length > 0) await items.remove(removed);
        if (resolved.length > 0) await items.save(resolved);
        cart.revision += 1;
        cart.expiresAt = this.expiryFrom(Date.now());
        cart = await carts.save(cart);
        const savedItems = await items.find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        return { cart, items: savedItems };
      });
      if (shouldSetCookie) this.setCookie(response, request, token);
      return { message: 'Cart updated.', data: await this.snapshot(result.cart, result.items) };
    } catch (error: unknown) {
      this.rethrow(error, 'Your cart is temporarily unavailable. Please try again later.');
    }
  }

  private async currentVariant(manager: ReturnType<DataSource['createEntityManager']>, variantId: string): Promise<{
    variant: CatalogProductVariantEntity;
    product: CatalogProductEntity;
    imageUrl: string | null;
  } | null> {
    const variant = await manager.getRepository(CatalogProductVariantEntity).findOne({
      where: { id: variantId },
      relations: { product: true },
    });
    if (!variant || !variant.isPublished || !variant.product?.isPublished) return null;
    const variantImage = await manager.getRepository(CatalogVariantImageEntity).findOne({
      where: { variantId },
      order: { sortOrder: 'ASC', imageId: 'ASC' },
    });
    const productImage = variantImage ? null : await manager.getRepository(CatalogProductImageEntity).findOne({
      where: { productId: variant.productId },
      order: { sortOrder: 'ASC', imageId: 'ASC' },
    });
    return { variant, product: variant.product, imageUrl: variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? null };
  }

  private applyCurrentIdentity(
    line: BrowserCartItemEntity,
    current: { variant: CatalogProductVariantEntity; product: CatalogProductEntity; imageUrl: string | null },
  ): void {
    line.productId = current.product.id;
    line.slug = current.product.slug;
    line.name = current.product.name;
    line.options = this.normalizeOptions(current.variant.options);
    line.imageUrl = current.imageUrl;
  }

  private async snapshot(cart: BrowserCartEntity, lines: BrowserCartItemEntity[]): Promise<CartSnapshot> {
    const variantIds = [...new Set(lines.map((line) => line.variantId))];
    if (variantIds.length === 0) {
      return { cart: { revision: cart.revision, currency: 'USD', items: [], itemCount: 0,
        totals: { subtotal: 0, discount: 0, shipping: null, tax: null, estimatedTotal: 0, isFinal: false },
        eligibleForCheckout: false } };
    }
    try {
      const variants = await this.variants.find({ where: { id: In(variantIds) }, relations: { product: true } });
      const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
      const productIds = [...new Set(variants.map((variant) => variant.productId))];
      const variantImages = await this.variantImages.find({
        where: { variantId: In(variantIds) },
        order: { sortOrder: 'ASC', imageId: 'ASC' },
      });
      const productImages = productIds.length > 0 ? await this.productImages.find({
        where: { productId: In(productIds) },
        order: { sortOrder: 'ASC', imageId: 'ASC' },
      }) : [];
      const variantImageMap = new Map<string, string>();
      for (const image of variantImages) if (!variantImageMap.has(image.variantId)) variantImageMap.set(image.variantId, image.url);
      const productImageMap = new Map<string, string>();
      for (const image of productImages) if (!productImageMap.has(image.productId)) productImageMap.set(image.productId, image.url);
      const items: CartItemSnapshot[] = lines.map((line) => {
        const variant = variantMap.get(line.variantId);
        const product = variant?.product;
        const available = Boolean(variant?.isPublished && product?.isPublished);
        if (!available || !variant || !product) {
          return { variantId: line.variantId, productId: line.productId, slug: line.slug, name: line.name,
            options: this.normalizeOptions(line.options), imageUrl: line.imageUrl, quantity: line.quantity,
            maxQuantity: 0, status: 'UNAVAILABLE', unitPrice: null, compareAtPrice: null, lineTotal: null };
        }
        const maxQuantity = Math.min(variant.maxQuantity, variant.inventoryQuantity);
        const status: CartItemStatus = variant.availability !== 'IN_STOCK' || variant.inventoryQuantity === 0 || maxQuantity === 0
          ? 'OUT_OF_STOCK'
          : line.quantity > maxQuantity ? 'QUANTITY_EXCEEDED' : 'AVAILABLE';
        const unitPrice = this.toApiCents(variant.price);
        const compareAtPrice = variant.compareAtPrice === null ? null : this.toApiCents(variant.compareAtPrice);
        const lineTotal = unitPrice * line.quantity;
        if (!Number.isSafeInteger(lineTotal)) throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
        return {
          variantId: line.variantId, productId: product.id, slug: product.slug, name: product.name,
          options: this.normalizeOptions(variant.options),
          imageUrl: variantImageMap.get(variant.id) ?? productImageMap.get(product.id) ?? product.imageUrl ?? line.imageUrl,
          quantity: line.quantity, maxQuantity, status, unitPrice, compareAtPrice, lineTotal,
        };
      });
      const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
      const subtotal = items.some((item) => item.lineTotal === null)
        ? null
        : items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
      if (subtotal !== null && !Number.isSafeInteger(subtotal)) {
        throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
      }
      return {
        cart: {
          revision: cart.revision,
          currency: 'USD',
          items,
          itemCount,
          totals: { subtotal, discount: 0, shipping: null, tax: null, estimatedTotal: subtotal, isFinal: false },
          eligibleForCheckout: items.length > 0 && items.every((item) => item.status === 'AVAILABLE'),
        },
      };
    } catch (error: unknown) {
      this.rethrow(error, 'The product catalog is temporarily unavailable. Please try again later.');
    }
  }

  private normalizeOptions(value: unknown): CartVariantOptions {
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
      httpOnly: true,
      sameSite: 'lax',
      secure: request.secure,
      path: '/api/v1',
      maxAge: CART_LIFETIME_MS,
    });
  }

  private expiryFrom(milliseconds: number): Date {
    return new Date(milliseconds + CART_LIFETIME_MS);
  }

  private cartChanged(): ConflictException {
    return new ConflictException('Your cart changed. Review it before trying again.');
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
