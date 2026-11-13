import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, QueryFailedError, Repository } from 'typeorm';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { AddCartItemDto, ReplaceCartDto } from './dto/cart.dto';
import { CartError } from './cart-error';
import { ShoppingCartEntity } from './entities/shopping-cart.entity';
import { ShoppingCartItemEntity } from './entities/shopping-cart-item.entity';

const cartLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

type CartLineStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE';
type Options = { color: string | null; size: string | null; memory: string | null; storage: string | null };
type CartLine = {
  variantId: string; productId: string; slug: string; name: string; options: Options; imageUrl: string | null;
  quantity: number; maxQuantity: number; status: CartLineStatus; unitPrice: number | null;
  compareAtPrice: number | null; lineTotal: number | null;
};
type CartPayload = {
  cart: {
    revision: number; currency: 'USD'; items: CartLine[]; itemCount: number;
    totals: { subtotal: number | null; discount: 0; shipping: null; tax: null; estimatedTotal: number | null; isFinal: false };
    eligibleForCheckout: boolean;
  };
};
type ServiceResult = { message: string; data: CartPayload; browserToken?: string };
type CatalogLine = {
  variantId: string; productId: string; slug: string; name: string; options: Options; imageUrl: string | null;
  maxQuantity: number; unitPrice: number; compareAtPrice: number | null; available: boolean;
};

@Injectable()
export class CartService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(ShoppingCartEntity) private readonly carts: Repository<ShoppingCartEntity>,
  ) {}

  async getCart(browserToken: string | null): Promise<ServiceResult> {
    try {
      const cart = await this.findCart(this.carts.manager, browserToken, false);
      if (!cart) return { message: 'Cart retrieved.', data: emptyCart() };
      const items = await this.carts.manager.getRepository(ShoppingCartItemEntity).find({
        where: { cartId: cart.id }, order: { position: 'ASC' },
      });
      return { message: 'Cart retrieved.', data: await this.toPayload(this.carts.manager, cart, items) };
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  async addItem(browserToken: string | null, input: AddCartItemDto): Promise<ServiceResult> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        let cart = await this.findCart(manager, browserToken, true);
        if (!cart && input.expectedRevision !== 0) throw cartChanged();
        const catalog = await this.loadCatalog(manager, input.variantId);
        if (!catalog) throw variantNotFound();
        if (!catalog.available) throw quantityUnavailable();

        let newToken: string | undefined;
        if (!cart) {
          const created = this.createCart();
          cart = created.cart;
          newToken = created.token;
          await manager.save(cart);
        } else if (cart.revision !== input.expectedRevision) {
          throw cartChanged();
        }

        const items = await manager.getRepository(ShoppingCartItemEntity).find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        const existing = items.find((item) => item.variantId === input.variantId);
        if (!existing && items.length >= 50) throw cartLimitReached();
        const desired = (existing?.quantity ?? 0) + input.quantity;
        if (desired > catalog.maxQuantity) throw quantityUnavailable();

        if (existing) {
          existing.quantity = desired;
          applyIdentity(existing, catalog);
          await manager.save(existing);
        } else {
          const item = manager.create(ShoppingCartItemEntity, {
            cartId: cart.id, variantId: input.variantId, position: items.length, quantity: desired,
          });
          applyIdentity(item, catalog);
          await manager.save(item);
          items.push(item);
        }
        cart.revision += 1;
        cart.expiresAt = expiresFromNow();
        await manager.save(cart);
        const currentItems = existing ? items : items;
        return { message: 'Added to cart.', data: await this.toPayload(manager, cart, currentItems), browserToken: newToken };
      });
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  async replaceCart(browserToken: string | null, input: ReplaceCartDto): Promise<ServiceResult> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        let cart = await this.findCart(manager, browserToken, true);
        if (!cart && input.expectedRevision !== 0) throw cartChanged();
        let newToken: string | undefined;
        if (!cart) {
          if (input.items.length > 0) throw validationError();
          const created = this.createCart();
          cart = created.cart;
          newToken = created.token;
          await manager.save(cart);
        } else if (cart.revision !== input.expectedRevision) {
          throw cartChanged();
        }

        const repository = manager.getRepository(ShoppingCartItemEntity);
        const stored = await repository.find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        const storedByVariant = new Map(stored.map((item) => [item.variantId, item]));
        if (input.items.some((item) => !storedByVariant.has(item.variantId))) throw validationError();

        const requested = new Map(input.items.map((item) => [item.variantId, item.quantity]));
        const removed = stored.filter((item) => !requested.has(item.variantId));
        const retained = stored.filter((item) => requested.has(item.variantId));
        for (const item of retained) {
          const catalog = await this.loadCatalog(manager, item.variantId);
          if (!catalog) throw variantNotFound();
          const quantity = requested.get(item.variantId);
          if (quantity === undefined) throw validationError();
          if (!catalog.available || quantity > catalog.maxQuantity) throw quantityUnavailable();
          item.quantity = quantity;
          applyIdentity(item, catalog);
        }
        if (removed.length > 0) await repository.remove(removed);
        retained.forEach((item, index) => { item.position = index; });
        if (retained.length > 0) await repository.save(retained);

        cart.revision += 1;
        cart.expiresAt = expiresFromNow();
        await manager.save(cart);
        return { message: 'Cart updated.', data: await this.toPayload(manager, cart, retained), browserToken: newToken };
      });
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  private createCart(): { cart: ShoppingCartEntity; token: string } {
    const token = randomBytes(32).toString('base64url');
    return {
      token,
      cart: this.carts.create({ id: randomUUID(), tokenDigest: digestToken(token), revision: 0, expiresAt: expiresFromNow() }),
    };
  }

  private async findCart(manager: EntityManager, token: string | null, lock: boolean): Promise<ShoppingCartEntity | null> {
    if (!token || !tokenPattern.test(token)) return null;
    const builder = manager.getRepository(ShoppingCartEntity).createQueryBuilder('cart')
      .addSelect('cart.tokenDigest')
      .where('cart.tokenDigest = :digest', { digest: digestToken(token) });
    if (lock) builder.setLock('pessimistic_write');
    const cart = await builder.getOne();
    if (!cart || cart.expiresAt.getTime() <= Date.now()) return null;
    return cart;
  }

  private async loadCatalog(manager: EntityManager, variantId: string): Promise<CatalogLine | null> {
    try {
      const variant = await manager.getRepository(CatalogProductVariantEntity).findOne({
        where: { id: variantId }, relations: { images: true, product: { images: true } },
      });
      if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') return null;
      const variantImage = [...variant.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
      const productImage = [...variant.product.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
      return {
        variantId: variant.id,
        productId: variant.product.id,
        slug: variant.product.slug,
        name: variant.product.name,
        options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage },
        imageUrl: variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? null,
        maxQuantity: variant.maxQuantity,
        unitPrice: decimalToCents(variant.priceAmount),
        compareAtPrice: variant.compareAtPriceAmount === null ? null : decimalToCents(variant.compareAtPriceAmount),
        available: variant.availability === 'IN_STOCK' && variant.maxQuantity > 0,
      };
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) throw catalogUnavailable();
      throw error;
    }
  }

  private async toPayload(manager: EntityManager, cart: ShoppingCartEntity, items: ShoppingCartItemEntity[]): Promise<CartPayload> {
    const lines: CartLine[] = [];
    for (const item of [...items].sort((a, b) => a.position - b.position)) {
      const catalog = await this.loadCatalog(manager, item.variantId);
      if (!catalog) {
        lines.push({
          variantId: item.variantId, productId: item.lastKnownProductId, slug: item.lastKnownSlug, name: item.lastKnownName,
          options: itemOptions(item), imageUrl: item.lastKnownImageUrl, quantity: item.quantity, maxQuantity: 0,
          status: 'UNAVAILABLE', unitPrice: null, compareAtPrice: null, lineTotal: null,
        });
        continue;
      }
      const status: CartLineStatus = !catalog.available
        ? 'OUT_OF_STOCK'
        : item.quantity > catalog.maxQuantity ? 'QUANTITY_EXCEEDED' : 'AVAILABLE';
      lines.push({
        variantId: item.variantId, productId: catalog.productId, slug: catalog.slug, name: catalog.name,
        options: catalog.options, imageUrl: catalog.imageUrl, quantity: item.quantity, maxQuantity: catalog.maxQuantity,
        status, unitPrice: catalog.unitPrice, compareAtPrice: catalog.compareAtPrice,
        lineTotal: catalog.unitPrice * item.quantity,
      });
    }
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = lines.some((line) => line.lineTotal === null)
      ? null : lines.reduce((sum, line) => sum + (line.lineTotal ?? 0), 0);
    return {
      cart: {
        revision: cart.revision, currency: 'USD', items: lines, itemCount,
        totals: { subtotal, discount: 0, shipping: null, tax: null, estimatedTotal: subtotal, isFinal: false },
        eligibleForCheckout: lines.length > 0 && lines.every((line) => line.status === 'AVAILABLE'),
      },
    };
  }

  private mapFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) return cartUnavailable();
    return new CartError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }
}

function applyIdentity(item: ShoppingCartItemEntity, catalog: CatalogLine): void {
  item.lastKnownProductId = catalog.productId;
  item.lastKnownSlug = catalog.slug;
  item.lastKnownName = catalog.name;
  item.lastKnownColor = catalog.options.color;
  item.lastKnownSize = catalog.options.size;
  item.lastKnownMemory = catalog.options.memory;
  item.lastKnownStorage = catalog.options.storage;
  item.lastKnownImageUrl = catalog.imageUrl;
}
function itemOptions(item: ShoppingCartItemEntity): Options {
  return { color: item.lastKnownColor, size: item.lastKnownSize, memory: item.lastKnownMemory, storage: item.lastKnownStorage };
}
function digestToken(token: string): Buffer { return createHash('sha256').update(token).digest(); }
function expiresFromNow(): Date { return new Date(Date.now() + cartLifetimeMs); }
function decimalToCents(value: string): number {
  const [whole, fraction = ''] = value.split('.');
  return Number(BigInt(whole) * 100n + BigInt(`${fraction}00`.slice(0, 2)));
}
function emptyCart(): CartPayload {
  return { cart: { revision: 0, currency: 'USD', items: [], itemCount: 0, totals: { subtotal: 0, discount: 0, shipping: null, tax: null, estimatedTotal: 0, isFinal: false }, eligibleForCheckout: false } };
}
function validationError(): CartError { return new CartError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.'); }
function variantNotFound(): CartError { return new CartError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'); }
function quantityUnavailable(): CartError { return new CartError(HttpStatus.CONFLICT, 'QUANTITY_UNAVAILABLE', 'The requested quantity is not available. Review your cart.'); }
function cartLimitReached(): CartError { return new CartError(HttpStatus.CONFLICT, 'CART_LIMIT_REACHED', 'Your cart can contain at most 50 product configurations.'); }
function cartChanged(): CartError { return new CartError(HttpStatus.CONFLICT, 'CART_CHANGED', 'Your cart changed. Review it before trying again.'); }
function catalogUnavailable(): CartError { return new CartError(HttpStatus.SERVICE_UNAVAILABLE, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'); }
function cartUnavailable(): CartError { return new CartError(HttpStatus.SERVICE_UNAVAILABLE, 'CART_UNAVAILABLE', 'Your cart is temporarily unavailable. Please try again later.'); }
