import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In } from 'typeorm';
import { ProductImageEntity } from '../catalog/entities/product-image.entity';
import { ProductVariantImageEntity } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantEntity } from '../catalog/entities/product-variant.entity';
import { CartHttpException, cartError } from './cart-error';
import { AddCartItemDto, ReplaceCartDto } from './dto/cart.dto';
import { BrowserCartItemEntity } from './entities/browser-cart-item.entity';
import { BrowserCartEntity } from './entities/browser-cart.entity';

type CartLineStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE';
interface CartLinePayload {
  variantId: string; productId: string; slug: string; name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null; quantity: number; maxQuantity: number; status: CartLineStatus;
  unitPrice: number | null; compareAtPrice: number | null; lineTotal: number | null;
}
export interface CartPayload {
  cart: {
    revision: number; currency: 'USD'; items: CartLinePayload[]; itemCount: number;
    totals: { subtotal: number | null; discount: 0; shipping: null; tax: null; estimatedTotal: number | null; isFinal: false };
    eligibleForCheckout: boolean;
  };
}
interface CatalogSnapshot {
  variant: ProductVariantEntity;
  imageUrl: string | null;
}

const sevenDaysMilliseconds = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class CartService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async getCart(tokenHash: string): Promise<{ message: string; data: CartPayload }> {
    try {
      const data = await this.dataSource.transaction(async (manager) => {
        const cart = await this.findCart(manager, tokenHash, false);
        if (!cart) return this.emptyPayload();
        if (cart.expiresAt.getTime() <= Date.now()) {
          await manager.delete(BrowserCartEntity, { id: cart.id });
          return this.emptyPayload();
        }
        return this.buildPayload(manager, cart);
      });
      return { message: 'Cart retrieved.', data };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  async addItem(tokenHash: string, input: AddCartItemDto): Promise<{ message: string; data: CartPayload }> {
    try {
      const data = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const cart = await this.getOrCreateLockedCart(manager, tokenHash, input.expectedRevision);
        this.assertRevision(cart, input.expectedRevision);
        const items = await this.loadItems(manager, cart.id);
        const existing = items.find((item) => item.variantId === input.variantId);
        if (!existing && items.length >= 50) throw cartError.limitReached();
        const catalog = await this.loadAvailableCatalog(manager, input.variantId);
        const nextQuantity = (existing?.quantity ?? 0) + input.quantity;
        if (catalog.variant.availability !== 'IN_STOCK' || nextQuantity > catalog.variant.maxQuantity) throw cartError.quantityUnavailable();
        const snapshot = this.snapshot(catalog);
        if (existing) {
          existing.quantity = nextQuantity;
          Object.assign(existing, snapshot);
          await manager.save(BrowserCartItemEntity, existing);
        } else {
          const position = items.length === 0 ? 0 : Math.max(...items.map((item) => item.position)) + 1;
          await manager.save(BrowserCartItemEntity, manager.create(BrowserCartItemEntity, {
            id: randomUUID(), cartId: cart.id, variantId: input.variantId, quantity: nextQuantity, position, ...snapshot,
          }));
        }
        this.advanceCart(cart);
        await manager.save(BrowserCartEntity, cart);
        return this.buildPayload(manager, cart);
      });
      return { message: 'Added to cart.', data };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  async replaceCart(tokenHash: string, input: ReplaceCartDto): Promise<{ message: string; data: CartPayload }> {
    try {
      const data = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const cart = await this.getOrCreateLockedCart(manager, tokenHash, input.expectedRevision);
        this.assertRevision(cart, input.expectedRevision);
        const requestedIds = input.items.map((item) => item.variantId);
        if (new Set(requestedIds).size !== requestedIds.length) throw cartError.validation({ items: ['Variant IDs must be unique.'] });
        const stored = await this.loadItems(manager, cart.id);
        const byVariant = new Map(stored.map((item) => [item.variantId, item]));
        const unknownIndex = input.items.findIndex((item) => !byVariant.has(item.variantId));
        if (unknownIndex >= 0) throw cartError.validation({ [`items.${unknownIndex}.variantId`]: ['PUT cannot add a new variant.'] });

        for (let index = 0; index < input.items.length; index += 1) {
          const requested = input.items[index];
          const catalog = await this.loadAvailableCatalog(manager, requested.variantId);
          if (catalog.variant.availability !== 'IN_STOCK' || requested.quantity > catalog.variant.maxQuantity) throw cartError.quantityUnavailable();
          const entity = byVariant.get(requested.variantId);
          if (!entity) throw cartError.internal();
          entity.quantity = requested.quantity;
          Object.assign(entity, this.snapshot(catalog));
          await manager.save(BrowserCartItemEntity, entity);
        }
        const keep = new Set(requestedIds);
        const removed = stored.filter((item) => !keep.has(item.variantId));
        if (removed.length > 0) await manager.remove(BrowserCartItemEntity, removed);
        this.advanceCart(cart);
        await manager.save(BrowserCartEntity, cart);
        return this.buildPayload(manager, cart);
      });
      return { message: 'Cart updated.', data };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  private async findCart(manager: EntityManager, tokenHash: string, lock: boolean): Promise<BrowserCartEntity | null> {
    const query = manager.getRepository(BrowserCartEntity).createQueryBuilder('cart')
      .addSelect('cart.lookupTokenHash').where('cart.lookupTokenHash = :tokenHash', { tokenHash });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private async getOrCreateLockedCart(manager: EntityManager, tokenHash: string, expectedRevision: number): Promise<BrowserCartEntity> {
    let cart = await this.findCart(manager, tokenHash, true);
    if (cart && cart.expiresAt.getTime() <= Date.now()) {
      await manager.delete(BrowserCartEntity, { id: cart.id });
      cart = null;
    }
    if (cart) return cart;
    if (expectedRevision !== 0) throw cartError.changed();
    const created = manager.create(BrowserCartEntity, {
      id: randomUUID(), lookupTokenHash: tokenHash, revision: '0', expiresAt: new Date(Date.now() + sevenDaysMilliseconds),
    });
    await manager.save(BrowserCartEntity, created);
    return this.findCart(manager, tokenHash, true).then((locked) => locked ?? created);
  }

  private assertRevision(cart: BrowserCartEntity, expected: number): void {
    if (Number(cart.revision) !== expected) throw cartError.changed();
  }

  private advanceCart(cart: BrowserCartEntity): void {
    const current = Number(cart.revision);
    if (!Number.isSafeInteger(current) || current >= Number.MAX_SAFE_INTEGER) throw cartError.internal();
    cart.revision = String(current + 1);
    cart.expiresAt = new Date(Date.now() + sevenDaysMilliseconds);
  }

  private loadItems(manager: EntityManager, cartId: string): Promise<BrowserCartItemEntity[]> {
    return manager.find(BrowserCartItemEntity, { where: { cartId }, order: { position: 'ASC', id: 'ASC' } });
  }

  private async loadAvailableCatalog(manager: EntityManager, variantId: string): Promise<CatalogSnapshot> {
    const variant = await manager.findOne(ProductVariantEntity, { where: { id: variantId, publicationStatus: 'PUBLISHED' }, relations: { product: true } });
    if (!variant || variant.product.publicationStatus !== 'PUBLISHED') throw cartError.variantNotFound();
    const variantImage = await manager.findOne(ProductVariantImageEntity, { where: { variantId }, order: { displayOrder: 'ASC', id: 'ASC' } });
    const productImage = variantImage ? null : await manager.findOne(ProductImageEntity, { where: { productId: variant.productId }, order: { displayOrder: 'ASC', id: 'ASC' } });
    return { variant, imageUrl: variantImage?.url ?? productImage?.url ?? null };
  }

  private snapshot(catalog: CatalogSnapshot): Pick<BrowserCartItemEntity, 'lastKnownProductId' | 'lastKnownSlug' | 'lastKnownName' | 'lastKnownColor' | 'lastKnownSize' | 'lastKnownMemory' | 'lastKnownStorage' | 'lastKnownImageUrl'> {
    return {
      lastKnownProductId: catalog.variant.productId, lastKnownSlug: catalog.variant.product.slug, lastKnownName: catalog.variant.product.name,
      lastKnownColor: catalog.variant.color, lastKnownSize: catalog.variant.size, lastKnownMemory: catalog.variant.memory,
      lastKnownStorage: catalog.variant.storage, lastKnownImageUrl: catalog.imageUrl,
    };
  }

  private async buildPayload(manager: EntityManager, cart: BrowserCartEntity): Promise<CartPayload> {
    const stored = await this.loadItems(manager, cart.id);
    const variantIds = stored.map((item) => item.variantId);
    const variants = variantIds.length === 0 ? [] : await manager.find(ProductVariantEntity, { where: { id: In(variantIds) }, relations: { product: true } });
    const current = new Map(variants.map((variant) => [variant.id, variant]));
    const published = variants.filter((variant) => variant.publicationStatus === 'PUBLISHED' && variant.product.publicationStatus === 'PUBLISHED');
    const publishedIds = published.map((variant) => variant.id);
    const productIds = [...new Set(published.map((variant) => variant.productId))];
    const variantImages = publishedIds.length === 0 ? [] : await manager.find(ProductVariantImageEntity, { where: { variantId: In(publishedIds) }, order: { displayOrder: 'ASC', id: 'ASC' } });
    const productImages = productIds.length === 0 ? [] : await manager.find(ProductImageEntity, { where: { productId: In(productIds) }, order: { displayOrder: 'ASC', id: 'ASC' } });
    const firstVariantImage = new Map<string, string>();
    for (const image of variantImages) if (!firstVariantImage.has(image.variantId)) firstVariantImage.set(image.variantId, image.url);
    const firstProductImage = new Map<string, string>();
    for (const image of productImages) if (!firstProductImage.has(image.productId)) firstProductImage.set(image.productId, image.url);

    const items: CartLinePayload[] = stored.map((item) => {
      const variant = current.get(item.variantId);
      const isPublished = variant?.publicationStatus === 'PUBLISHED' && variant.product.publicationStatus === 'PUBLISHED';
      if (!variant || !isPublished) return this.unavailableLine(item);
      const status: CartLineStatus = variant.availability === 'OUT_OF_STOCK' || variant.maxQuantity === 0
        ? 'OUT_OF_STOCK' : item.quantity > variant.maxQuantity ? 'QUANTITY_EXCEEDED' : 'AVAILABLE';
      const unitPrice = Number(variant.priceCents);
      return {
        variantId: item.variantId, productId: variant.productId, slug: variant.product.slug, name: variant.product.name,
        options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage },
        imageUrl: firstVariantImage.get(variant.id) ?? firstProductImage.get(variant.productId) ?? item.lastKnownImageUrl,
        quantity: item.quantity, maxQuantity: variant.maxQuantity, status, unitPrice,
        compareAtPrice: variant.compareAtPriceCents === null ? null : Number(variant.compareAtPriceCents), lineTotal: unitPrice * item.quantity,
      };
    });
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.some((item) => item.lineTotal === null) ? null : items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
    return { cart: { revision: Number(cart.revision), currency: 'USD', items, itemCount, totals: { subtotal, discount: 0, shipping: null, tax: null, estimatedTotal: subtotal, isFinal: false }, eligibleForCheckout: items.length > 0 && items.every((item) => item.status === 'AVAILABLE') } };
  }

  private unavailableLine(item: BrowserCartItemEntity): CartLinePayload {
    return {
      variantId: item.variantId, productId: item.lastKnownProductId, slug: item.lastKnownSlug, name: item.lastKnownName,
      options: { color: item.lastKnownColor, size: item.lastKnownSize, memory: item.lastKnownMemory, storage: item.lastKnownStorage },
      imageUrl: item.lastKnownImageUrl, quantity: item.quantity, maxQuantity: 0, status: 'UNAVAILABLE',
      unitPrice: null, compareAtPrice: null, lineTotal: null,
    };
  }

  private emptyPayload(): CartPayload {
    return { cart: { revision: 0, currency: 'USD', items: [], itemCount: 0, totals: { subtotal: 0, discount: 0, shipping: null, tax: null, estimatedTotal: 0, isFinal: false }, eligibleForCheckout: false } };
  }

  private rethrow(error: unknown): never {
    if (error instanceof CartHttpException) throw error;
    throw cartError.unavailable();
  }
}
