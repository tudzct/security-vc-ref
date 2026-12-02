import { Injectable } from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { BrowserCartItem } from './entities/browser-cart-item.entity';
import { BrowserCart } from './entities/browser-cart.entity';

const VALIDATION_ERROR = 'Please correct the highlighted fields.';
const VARIANT_NOT_FOUND = 'This product configuration is not available.';
const QUANTITY_UNAVAILABLE = 'The requested quantity is not available. Review your cart.';
const CART_LIMIT_REACHED = 'Your cart can contain at most 50 product configurations.';
const CART_CHANGED = 'Your cart changed. Review it before trying again.';
const CART_UNAVAILABLE = 'Your cart is temporarily unavailable. Please try again later.';
const CATALOG_UNAVAILABLE = 'The product catalog is temporarily unavailable. Please try again later.';
const INTERNAL_ERROR = 'Unable to complete your request. Please try again later.';
const CART_MAX_VARIANTS = 50;
const CART_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

type LineStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE';

interface CartLineResponse {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  quantity: number;
  maxQuantity: number;
  status: LineStatus;
  unitPrice: number | null;
  compareAtPrice: number | null;
  lineTotal: number | null;
}

export interface CartResponse {
  revision: number;
  currency: 'USD';
  items: CartLineResponse[];
  itemCount: number;
  totals: { subtotal: number | null; discount: 0; shipping: null; tax: null; estimatedTotal: number | null; isFinal: false };
  eligibleForCheckout: boolean;
}

interface CatalogSnapshot {
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  price: number;
  compareAtPrice: number | null;
  maxQuantity: number;
  missing: boolean;
}

interface MutationResult {
  cart: CartResponse;
  browserToken: string;
}

@Injectable()
export class CartService {
  constructor(private readonly dataSource: DataSource) {}

  async getCart(browserToken?: string): Promise<{ cart: CartResponse; browserToken: string }> {
    try {
      const effectiveToken = browserToken && /^[A-Za-z0-9_-]{43}$/.test(browserToken)
        ? browserToken
        : randomBytes(32).toString('base64url');
      const cartResponse = await this.dataSource.transaction(async (manager) => {
        const cart = await this.findCart(manager, effectiveToken);
        if (!cart) return this.emptyCart();
        if (cart.expiresAt.getTime() <= Date.now()) {
          await manager.getRepository(BrowserCart).delete(cart.id);
          return this.emptyCart();
        }
        return this.toResponse(manager, cart);
      });
      return { cart: cartResponse, browserToken: effectiveToken };
    } catch (error) {
      this.rethrowKnown(error);
      throw this.mapStorageError(error, CART_UNAVAILABLE);
    }
  }

  async addItem(browserToken: string | undefined, input: AddCartItemDto): Promise<MutationResult> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const carts = manager.getRepository(BrowserCart);
        const effectiveToken = browserToken && /^[A-Za-z0-9_-]{43}$/.test(browserToken)
          ? browserToken
          : randomBytes(32).toString('base64url');
        let cart = await this.findCart(manager, effectiveToken);
        if (cart?.expiresAt.getTime() !== undefined && cart.expiresAt.getTime() <= Date.now()) {
          await carts.delete(cart.id);
          cart = null;
        }
        this.assertRevision(cart, input.expectedRevision);

        const snapshot = await this.getCatalogSnapshot(manager, input.variantId);
        if (!snapshot || snapshot.missing) throw new CatalogApiError(404, VARIANT_NOT_FOUND);
        const items = manager.getRepository(BrowserCartItem);
        const current = cart
          ? await items.findOne({ where: { cartId: cart.id, variantId: input.variantId } })
          : null;
        const requestedQuantity = (current?.quantity ?? 0) + input.quantity;
        if (snapshot.maxQuantity === 0 || requestedQuantity > snapshot.maxQuantity) {
          throw new CatalogApiError(409, QUANTITY_UNAVAILABLE);
        }
        const lineCount = cart ? await items.count({ where: { cartId: cart.id } }) : 0;
        if (!current && lineCount >= CART_MAX_VARIANTS) throw new CatalogApiError(409, CART_LIMIT_REACHED);

        if (!cart) {
          cart = carts.create({
            id: randomUUID(),
            browserTokenHash: this.hashToken(effectiveToken),
            revision: 0,
            expiresAt: new Date(Date.now() + CART_LIFETIME_MS),
          });
          await carts.save(cart);
        }

        const displayOrder = current?.displayOrder ?? await this.nextDisplayOrder(manager, cart.id);
        await items.save(items.create({
          ...(current ? { id: current.id } : { id: randomUUID() }),
          cartId: cart.id,
          variantId: input.variantId,
          quantity: requestedQuantity,
          displayOrder,
          ...this.snapshotColumns(snapshot),
        }));
        cart.revision += 1;
        cart.expiresAt = new Date(Date.now() + CART_LIFETIME_MS);
        await carts.save(cart);
        return { cart: await this.toResponse(manager, cart), browserToken: effectiveToken };
      });
    } catch (error) {
      this.rethrowKnown(error);
      throw this.mapStorageError(error, CART_UNAVAILABLE);
    }
  }

  async updateCart(browserToken: string | undefined, input: UpdateCartDto): Promise<MutationResult> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const carts = manager.getRepository(BrowserCart);
        const effectiveToken = browserToken && /^[A-Za-z0-9_-]{43}$/.test(browserToken)
          ? browserToken
          : randomBytes(32).toString('base64url');
        let cart = await this.findCart(manager, effectiveToken);
        if (cart?.expiresAt.getTime() !== undefined && cart.expiresAt.getTime() <= Date.now()) {
          await carts.delete(cart.id);
          cart = null;
        }
        this.assertRevision(cart, input.expectedRevision);

        const requestedIds = new Set<string>();
        for (const row of input.items) {
          if (requestedIds.has(row.variantId)) throw new CatalogApiError(400, VALIDATION_ERROR);
          requestedIds.add(row.variantId);
        }
        const items = manager.getRepository(BrowserCartItem);
        const currentItems = cart ? await items.find({ where: { cartId: cart.id }, order: { displayOrder: 'ASC', id: 'ASC' } }) : [];
        const currentByVariant = new Map(currentItems.map((item) => [item.variantId, item]));
        const prepared: Array<{ item: BrowserCartItem; snapshot: CatalogSnapshot; quantity: number }> = [];
        for (const requested of input.items) {
          const item = currentByVariant.get(requested.variantId);
          if (!item) throw new CatalogApiError(400, VALIDATION_ERROR);
          const snapshot = await this.getCatalogSnapshot(manager, requested.variantId);
          if (!snapshot || snapshot.missing) throw new CatalogApiError(404, VARIANT_NOT_FOUND);
          if (snapshot.maxQuantity === 0 || requested.quantity > snapshot.maxQuantity) {
            throw new CatalogApiError(409, QUANTITY_UNAVAILABLE);
          }
          prepared.push({ item, snapshot, quantity: requested.quantity });
        }

        const retained = new Set(prepared.map(({ item }) => item.id));
        const removed = currentItems.filter((item) => !retained.has(item.id));
        if (removed.length > 0) await items.remove(removed);

        if (!cart) {
          cart = carts.create({
            id: randomUUID(),
            browserTokenHash: this.hashToken(effectiveToken),
            revision: 0,
            expiresAt: new Date(Date.now() + CART_LIFETIME_MS),
          });
          await carts.save(cart);
        }
        for (const row of prepared) {
          await items.save({ ...row.item, quantity: row.quantity, ...this.snapshotColumns(row.snapshot) });
        }
        cart.revision += 1;
        cart.expiresAt = new Date(Date.now() + CART_LIFETIME_MS);
        await carts.save(cart);
        return { cart: await this.toResponse(manager, cart), browserToken: effectiveToken };
      });
    } catch (error) {
      this.rethrowKnown(error);
      throw this.mapStorageError(error, CART_UNAVAILABLE);
    }
  }

  private async findCart(manager: EntityManager, browserToken?: string): Promise<BrowserCart | null> {
    if (!browserToken || !/^[A-Za-z0-9_-]{43}$/.test(browserToken)) return null;
    return manager.getRepository(BrowserCart).createQueryBuilder('cart')
      .setLock('pessimistic_write')
      .where('cart.browserTokenHash = :tokenHash', { tokenHash: this.hashToken(browserToken) })
      .getOne();
  }

  private assertRevision(cart: BrowserCart | null, expected: number): void {
    if ((cart?.revision ?? 0) !== expected) throw new CatalogApiError(409, CART_CHANGED);
  }

  private hashToken(token: string): Buffer {
    return createHash('sha256').update(token, 'utf8').digest();
  }

  private async nextDisplayOrder(manager: EntityManager, cartId: string): Promise<number> {
    const latest = await manager.getRepository(BrowserCartItem).findOne({
      where: { cartId }, order: { displayOrder: 'DESC' }, select: { displayOrder: true },
    });
    return (latest?.displayOrder ?? -1) + 1;
  }

  private async getCatalogSnapshot(manager: EntityManager, variantId: string): Promise<CatalogSnapshot | null> {
    try {
      const variant = await manager.getRepository(ProductVariant).findOne({ where: { id: variantId, publicationStatus: 'PUBLISHED' } });
      if (!variant) return null;
      const product = await manager.getRepository(Product).findOne({ where: { id: variant.productId, publicationStatus: 'PUBLISHED' } });
      if (!product) return null;
      const variantImage = await manager.getRepository(ProductVariantImage).findOne({
        where: { variantId: variant.id }, order: { displayOrder: 'ASC', id: 'ASC' }, select: { imageUrl: true },
      });
      const productImage = variantImage ? null : await manager.getRepository(ProductImage).findOne({
        where: { productId: product.id }, order: { displayOrder: 'ASC', id: 'ASC' }, select: { imageUrl: true },
      });
      const price = this.safeInteger(variant.priceCents);
      const compareAtPrice = variant.compareAtPriceCents === null ? null : this.safeInteger(variant.compareAtPriceCents);
      return {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        options: { color: variant.optionColor, size: variant.optionSize, memory: variant.optionMemory, storage: variant.optionStorage },
        imageUrl: variantImage?.imageUrl ?? productImage?.imageUrl ?? null,
        price,
        compareAtPrice,
        maxQuantity: Math.min(variant.availableQuantity, 99),
        missing: false,
      };
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  private snapshotColumns(snapshot: CatalogSnapshot): Partial<BrowserCartItem> {
    return {
      lastKnownProductId: snapshot.productId,
      lastKnownSlug: snapshot.slug,
      lastKnownName: snapshot.name,
      lastKnownColor: snapshot.options.color,
      lastKnownSize: snapshot.options.size,
      lastKnownMemory: snapshot.options.memory,
      lastKnownStorage: snapshot.options.storage,
      lastKnownImageUrl: snapshot.imageUrl,
    };
  }

  private async toResponse(manager: EntityManager, cart: BrowserCart): Promise<CartResponse> {
    const saved = await manager.getRepository(BrowserCartItem).find({
      where: { cartId: cart.id }, order: { displayOrder: 'ASC', id: 'ASC' },
    });
    const items: CartLineResponse[] = [];
    for (const line of saved) items.push(await this.toLine(manager, line));
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.some((item) => item.lineTotal === null)
      ? null
      : items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
    if (subtotal !== null && !Number.isSafeInteger(subtotal)) throw new CatalogApiError(500, INTERNAL_ERROR);
    return {
      revision: cart.revision,
      currency: 'USD',
      items,
      itemCount,
      totals: { subtotal, discount: 0, shipping: null, tax: null, estimatedTotal: subtotal, isFinal: false },
      eligibleForCheckout: items.length > 0 && items.every((item) => item.status === 'AVAILABLE'),
    };
  }

  private async toLine(manager: EntityManager, line: BrowserCartItem): Promise<CartLineResponse> {
    const snapshot = await this.getCatalogSnapshot(manager, line.variantId);
    const unavailable = !snapshot;
    const maxQuantity = unavailable ? 0 : snapshot.maxQuantity;
    const status: LineStatus = unavailable
      ? 'UNAVAILABLE'
      : maxQuantity === 0
        ? 'OUT_OF_STOCK'
        : line.quantity > maxQuantity
          ? 'QUANTITY_EXCEEDED'
          : 'AVAILABLE';
    const unitPrice = unavailable ? null : snapshot.price;
    const compareAtPrice = unavailable ? null : snapshot.compareAtPrice;
    const lineTotal = unitPrice === null ? null : unitPrice * line.quantity;
    if (lineTotal !== null && !Number.isSafeInteger(lineTotal)) throw new CatalogApiError(500, INTERNAL_ERROR);
    return {
      variantId: line.variantId,
      productId: snapshot?.productId ?? line.lastKnownProductId,
      slug: snapshot?.slug ?? line.lastKnownSlug,
      name: snapshot?.name ?? line.lastKnownName,
      options: snapshot?.options ?? {
        color: line.lastKnownColor, size: line.lastKnownSize, memory: line.lastKnownMemory, storage: line.lastKnownStorage,
      },
      imageUrl: snapshot?.imageUrl ?? line.lastKnownImageUrl,
      quantity: line.quantity,
      maxQuantity,
      status,
      unitPrice,
      compareAtPrice,
      lineTotal,
    };
  }

  private safeInteger(value: string | number): number {
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 0) throw new CatalogApiError(500, INTERNAL_ERROR);
    return parsed;
  }

  private emptyCart(): CartResponse {
    return {
      revision: 0,
      currency: 'USD',
      items: [],
      itemCount: 0,
      totals: { subtotal: 0, discount: 0, shipping: null, tax: null, estimatedTotal: 0, isFinal: false },
      eligibleForCheckout: false,
    };
  }

  private rethrowKnown(error: unknown): void {
    if (error instanceof CatalogApiError) throw error;
  }

  private mapStorageError(error: unknown, safeMessage: string): CatalogApiError {
    if (error instanceof QueryFailedError) return new CatalogApiError(503, safeMessage);
    return new CatalogApiError(500, INTERNAL_ERROR);
  }
}
