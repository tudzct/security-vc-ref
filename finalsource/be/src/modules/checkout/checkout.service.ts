import { createHash, randomUUID } from 'node:crypto';
import { ConflictException, HttpException, Injectable, NotFoundException, ServiceUnavailableException, UnprocessableEntityException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { DataSource, type EntityManager } from 'typeorm';
import { BrowserCartEntity } from '../cart/entities/browser-cart.entity';
import { BrowserCartItemEntity, type CartVariantOptions } from '../cart/entities/browser-cart-item.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CheckoutQuoteItemEntity } from './entities/checkout-quote-item.entity';
import { CheckoutQuoteEntity, type CheckoutAddressSnapshot, type CheckoutContactSnapshot } from './entities/checkout-quote.entity';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { CreateQuoteDto, type CheckoutAddressDto, type CheckoutContactDto, PlaceOrderDto } from './dto/create-quote.dto';

const CART_COOKIE = 'clicon_cart';
const CART_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const QUOTE_LIFETIME_MS = 15 * 60 * 1000;
const SHIPPING_CENTS = 500;

interface QuoteItemView {
  productId: string;
  variantId: string;
  name: string;
  options: CartVariantOptions;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface OrderView {
  id: string;
  orderNumber: string;
  quoteId: string;
  status: 'PLACED';
  paymentMethod: 'CASH_ON_DELIVERY';
  paymentStatus: 'UNPAID';
  currency: 'USD';
  total: number;
  placedAt: string;
}

export interface CheckoutOperationResponse { message: string; data: Record<string, unknown>; httpStatus?: number }

@Injectable()
export class CheckoutService {
  constructor(private readonly dataSource: DataSource) {}

  getOptions(): CheckoutOperationResponse {
    return {
      message: 'Checkout options retrieved.',
      data: {
        countries: [{ code: 'US', name: 'United States', regions: [{ code: 'CA', name: 'California', cities: [
          { code: 'SAN_FRANCISCO', name: 'San Francisco' }, { code: 'LOS_ANGELES', name: 'Los Angeles' },
        ] }] }],
        paymentMethods: [
          { code: 'CASH_ON_DELIVERY', enabled: true }, { code: 'VENMO', enabled: false },
          { code: 'PAYPAL', enabled: false }, { code: 'AMAZON_PAY', enabled: false }, { code: 'CARD', enabled: false },
        ],
        pricing: { currency: 'USD', shipping: SHIPPING_CENTS, discount: 0, tax: 0 },
      },
    };
  }

  refreshContextCookie(request: Request, response: Response): void {
    const token = this.readCookieToken(request);
    if (!token) return;
    response.cookie(CART_COOKIE, token, {
      httpOnly: true, sameSite: 'lax', secure: request.secure, path: '/api/v1', maxAge: CART_LIFETIME_MS,
    });
  }

  async createQuote(request: Request, dto: CreateQuoteDto): Promise<CheckoutOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) this.fail(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.');
    if (dto.paymentMethod !== 'CASH_ON_DELIVERY') {
      this.fail(422, 'PAYMENT_METHOD_UNAVAILABLE', 'This payment method is not available.');
    }
    if (dto.shipToDifferentAddress !== (dto.shippingAddress !== null)) {
      this.fail(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    }
    const contact = this.normalizeContact(dto.contact);
    const billing = this.normalizeAddress(dto.billingAddress);
    const shipping = dto.shippingAddress ? this.normalizeAddress(dto.shippingAddress) : null;
    this.assertSupportedAddress(billing);
    if (shipping) this.assertSupportedAddress(shipping);
    const notes = this.normalizeNotes(dto.orderNotes);
    const tokenHash = this.hashToken(token);

    try {
      return await this.dataSource.transaction(async (manager) => {
        const cart = await this.lockCart(manager, tokenHash);
        if (!cart || cart.expiresAt.getTime() <= Date.now() || cart.revision !== dto.expectedCartRevision) {
          this.fail(409, cart ? 'CART_CHANGED' : 'CART_EMPTY', cart ? 'Your cart changed. Review it before trying again.' : 'Your cart is empty.');
        }
        const cartItems = await manager.getRepository(BrowserCartItemEntity).find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        if (cartItems.length === 0) this.fail(409, 'CART_EMPTY', 'Your cart is empty.');

        const snapshot: QuoteItemView[] = [];
        for (const line of cartItems) {
          const variant = await this.currentVariant(manager, line.variantId, false);
          if (!variant) this.fail(404, 'VARIANT_NOT_FOUND', 'This product configuration is not available.');
          if (variant.availability !== 'IN_STOCK' || variant.inventoryQuantity < line.quantity || line.quantity > variant.maxQuantity) {
            this.fail(409, 'QUANTITY_UNAVAILABLE', 'The requested quantity is not available. Review your cart.');
          }
          const price = this.toCents(variant.price);
          const lineTotal = price * line.quantity;
          if (!Number.isSafeInteger(lineTotal)) this.fail(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
          const variantImage = await manager.getRepository(CatalogVariantImageEntity).findOne({ where: { variantId: variant.id }, order: { sortOrder: 'ASC', imageId: 'ASC' } });
          const productImage = variantImage ? null : await manager.getRepository(CatalogProductImageEntity).findOne({ where: { productId: variant.productId }, order: { sortOrder: 'ASC', imageId: 'ASC' } });
          const options = this.normalizeOptions(variant.options);
          snapshot.push({
            productId: variant.productId, variantId: variant.id, name: variant.product.name, options,
            imageUrl: variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? line.imageUrl,
            quantity: line.quantity, unitPrice: price, lineTotal,
          });
        }
        const subtotal = snapshot.reduce((sum, item) => sum + item.lineTotal, 0);
        const total = subtotal + SHIPPING_CENTS;
        if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(total)) this.fail(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
        const quoteId = randomUUID();
        const now = new Date();
        const quoteRepository = manager.getRepository(CheckoutQuoteEntity);
        const quote = await quoteRepository.save(quoteRepository.create({
          id: quoteId, browserContextTokenHash: tokenHash, cartIdSnapshot: cart.id, cartRevision: cart.revision,
          contactSnapshot: contact, billingAddressSnapshot: billing, shippingAddressSnapshot: shipping,
          paymentMethod: 'CASH_ON_DELIVERY', orderNotes: notes, currency: 'USD',
          subtotalCents: String(subtotal), discountCents: '0', shippingCents: String(SHIPPING_CENTS), taxCents: '0', totalCents: String(total),
          expiresAt: new Date(now.getTime() + QUOTE_LIFETIME_MS),
        }));
        const itemRepository = manager.getRepository(CheckoutQuoteItemEntity);
        await itemRepository.save(snapshot.map((item, position) => itemRepository.create({
          quoteId, position, productIdSnapshot: item.productId, variantIdSnapshot: item.variantId,
          nameSnapshot: item.name, optionsSnapshot: item.options, imageUrlSnapshot: item.imageUrl,
          quantity: item.quantity, unitPriceCents: String(item.unitPrice), lineTotalCents: String(item.lineTotal), quote,
        })));
        return { message: 'Checkout quote created.', data: { checkout: this.quoteView(quote, snapshot, 'READY', null) } };
      });
    } catch (error: unknown) {
      this.rethrow(error, 'Checkout is temporarily unavailable. Please try again later.');
    }
  }

  async getQuote(request: Request, quoteId: string): Promise<CheckoutOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) this.fail(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.');
    try {
      const quote = await this.dataSource.getRepository(CheckoutQuoteEntity).findOne({
        where: { id: quoteId, browserContextTokenHash: this.hashToken(token) },
        relations: { items: true, order: { items: true } },
      });
      if (!quote) this.fail(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.');
      const items = quote.items.sort((left, right) => left.position - right.position).map((item) => this.quoteItemView(item));
      const order = quote.order ? this.orderView(quote.order) : null;
      const status = order ? 'PLACED' : quote.expiresAt.getTime() <= Date.now() ? 'EXPIRED' : 'READY';
      return { message: 'Checkout retrieved.', data: { checkout: this.quoteView(quote, items, status, order) } };
    } catch (error: unknown) {
      this.rethrow(error, 'Checkout is temporarily unavailable. Please try again later.');
    }
  }

  async placeOrder(request: Request, dto: PlaceOrderDto): Promise<CheckoutOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) this.fail(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.');
    const tokenHash = this.hashToken(token);
    try {
      const response = await this.dataSource.transaction(async (manager) => {
        const quotes = manager.getRepository(CheckoutQuoteEntity);
        const quote = await quotes.createQueryBuilder('quote')
          .where('quote.id = :quoteId AND quote.browser_context_token_hash = :tokenHash', { quoteId: dto.quoteId, tokenHash })
          .setLock('pessimistic_write')
          .getOne();
        if (!quote) this.fail(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.');
        const existing = await manager.getRepository(OrderEntity).findOne({ where: { quoteId: quote.id }, relations: { items: true } });
        if (existing) return { created: false, order: existing };
        if (quote.expiresAt.getTime() <= Date.now()) this.fail(409, 'QUOTE_EXPIRED', 'Your checkout quote has expired. Review a new quote before placing your order.');

        const cart = await this.lockCart(manager, tokenHash);
        if (!cart || cart.id !== quote.cartIdSnapshot || cart.revision !== quote.cartRevision) {
          this.fail(409, 'CART_CHANGED', 'Your cart changed. Review it before trying again.');
        }
        const cartItems = await manager.getRepository(BrowserCartItemEntity).find({ where: { cartId: cart.id }, order: { position: 'ASC' } });
        if (cartItems.length === 0) this.fail(409, 'CART_EMPTY', 'Your cart is empty.');
        const quoteItems = await manager.getRepository(CheckoutQuoteItemEntity).find({ where: { quoteId: quote.id }, order: { position: 'ASC' } });
        if (quoteItems.length !== cartItems.length) this.fail(409, 'CART_CHANGED', 'Your cart changed. Review it before trying again.');

        const now = new Date();
        const orderId = randomUUID();
        const orderNumber = `CL-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
        const orderItems: OrderItemEntity[] = [];
        const lockedVariants = new Map<string, CatalogProductVariantEntity | null>();
        for (const variantId of cartItems.map((item) => item.variantId).sort()) {
          lockedVariants.set(variantId, await this.currentVariant(manager, variantId, true));
        }
        for (let index = 0; index < cartItems.length; index += 1) {
          const line = cartItems[index];
          const quoted = quoteItems[index];
          if (line.variantId !== quoted.variantIdSnapshot || line.quantity !== quoted.quantity) {
            this.fail(409, 'CART_CHANGED', 'Your cart changed. Review it before trying again.');
          }
          const variant = lockedVariants.get(line.variantId) ?? null;
          if (!variant) this.fail(404, 'VARIANT_NOT_FOUND', 'This product configuration is not available.');
          if (variant.availability !== 'IN_STOCK' || variant.inventoryQuantity < line.quantity || line.quantity > variant.maxQuantity) {
            this.fail(409, 'QUANTITY_UNAVAILABLE', 'The requested quantity is not available. Review your cart.');
          }
          if (this.toCents(variant.price) !== this.toCents(quoted.unitPriceCents)) {
            this.fail(409, 'QUOTE_CHANGED', 'Checkout prices have changed. Review a new quote before placing your order.');
          }
          variant.inventoryQuantity -= line.quantity;
          await manager.getRepository(CatalogProductVariantEntity).save(variant);
          orderItems.push(manager.getRepository(OrderItemEntity).create({
            id: randomUUID(), orderId, position: index, productIdSnapshot: quoted.productIdSnapshot,
            variantIdSnapshot: quoted.variantIdSnapshot, nameSnapshot: quoted.nameSnapshot,
            optionsSnapshot: quoted.optionsSnapshot, imageUrlSnapshot: quoted.imageUrlSnapshot,
            quantity: quoted.quantity, unitPriceCents: quoted.unitPriceCents, lineTotalCents: quoted.lineTotalCents,
          }));
        }

        const orderRepository = manager.getRepository(OrderEntity);
        const order = await orderRepository.save(orderRepository.create({
          id: orderId, quoteId: quote.id, browserContextTokenHash: tokenHash,
          cartIdSnapshot: cart.id, cartRevision: cart.revision, orderNumber,
          status: 'PLACED', paymentMethod: 'CASH_ON_DELIVERY', paymentStatus: 'UNPAID', currency: 'USD',
          totalCents: quote.totalCents, contactSnapshot: quote.contactSnapshot,
          billingAddressSnapshot: quote.billingAddressSnapshot,
          shippingAddressSnapshot: quote.shippingAddressSnapshot ?? quote.billingAddressSnapshot,
          orderNotes: quote.orderNotes, placedAt: now,
        }));
        await manager.getRepository(OrderItemEntity).save(orderItems);
        await manager.getRepository(BrowserCartItemEntity).delete({ cartId: cart.id });
        cart.revision += 1;
        cart.expiresAt = new Date(now.getTime() + CART_LIFETIME_MS);
        await manager.getRepository(BrowserCartEntity).save(cart);
        return { created: true, order };
      });
      return { message: 'Order placed successfully.', data: { order: this.orderView(response.order) }, httpStatus: response.created ? 201 : 200 };
    } catch (error: unknown) {
      this.rethrow(error, 'Checkout is temporarily unavailable. Please try again later.');
    }
  }

  private async lockCart(manager: EntityManager, tokenHash: string): Promise<BrowserCartEntity | null> {
    return manager.getRepository(BrowserCartEntity).createQueryBuilder('cart')
      .where('cart.context_token_hash = :tokenHash', { tokenHash })
      .setLock('pessimistic_write')
      .getOne();
  }

  private async currentVariant(manager: EntityManager, variantId: string, lock: boolean): Promise<CatalogProductVariantEntity | null> {
    const query = manager.getRepository(CatalogProductVariantEntity).createQueryBuilder('variant')
      .innerJoinAndSelect('variant.product', 'product')
      .where('variant.id = :variantId AND variant.is_published = true AND product.is_published = true', { variantId });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private quoteView(quote: CheckoutQuoteEntity, items: QuoteItemView[], status: 'READY' | 'EXPIRED' | 'PLACED', order: OrderView | null): Record<string, unknown> {
    return {
      quoteId: quote.id, status, cartRevision: quote.cartRevision, expiresAt: quote.expiresAt.toISOString(),
      currency: 'USD', items, totals: {
        subtotal: this.toCents(quote.subtotalCents), discount: this.toCents(quote.discountCents),
        shipping: this.toCents(quote.shippingCents), tax: this.toCents(quote.taxCents), total: this.toCents(quote.totalCents),
      }, order,
    };
  }

  private quoteItemView(item: CheckoutQuoteItemEntity): QuoteItemView {
    return {
      productId: item.productIdSnapshot, variantId: item.variantIdSnapshot, name: item.nameSnapshot,
      options: item.optionsSnapshot, imageUrl: item.imageUrlSnapshot, quantity: item.quantity,
      unitPrice: this.toCents(item.unitPriceCents), lineTotal: this.toCents(item.lineTotalCents),
    };
  }

  private orderView(order: OrderEntity): OrderView {
    return {
      id: order.id, orderNumber: order.orderNumber, quoteId: order.quoteId, status: 'PLACED',
      paymentMethod: 'CASH_ON_DELIVERY', paymentStatus: 'UNPAID', currency: 'USD',
      total: this.toCents(order.totalCents), placedAt: order.placedAt.toISOString(),
    };
  }

  private normalizeContact(contact: CheckoutContactDto): CheckoutContactSnapshot {
    return { email: contact.email.trim().toLowerCase(), phone: contact.phone.trim() };
  }

  private normalizeAddress(address: CheckoutAddressDto): CheckoutAddressSnapshot {
    const value: CheckoutAddressSnapshot = {
      firstName: address.firstName.trim(), lastName: address.lastName.trim(),
      company: address.company?.trim() || null, addressLine: address.addressLine.trim(),
      countryCode: address.countryCode, regionCode: address.regionCode, cityCode: address.cityCode,
      postalCode: address.postalCode,
    };
    if (!value.firstName || !value.lastName || !value.addressLine || value.firstName.length > 100 || value.lastName.length > 100 || value.addressLine.length > 200 || (value.company?.length ?? 0) > 100) {
      this.fail(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    }
    return value;
  }

  private assertSupportedAddress(address: CheckoutAddressSnapshot): void {
    if (address.countryCode !== 'US' || address.regionCode !== 'CA' || !['SAN_FRANCISCO', 'LOS_ANGELES'].includes(address.cityCode)) {
      throw new UnprocessableEntityException({ code: 'DELIVERY_UNAVAILABLE', message: 'This address is outside the supported delivery area.' });
    }
  }

  private normalizeNotes(notes: string | null): string | null {
    if (notes === null) return null;
    const trimmed = notes.trim();
    const length = [...trimmed].length;
    if (length === 0) return null;
    if (length > 500) this.fail(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    return trimmed;
  }

  private normalizeOptions(value: unknown): CartVariantOptions {
    const record = typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
    const textOrNull = (key: string): string | null => typeof record[key] === 'string' && record[key].length > 0 ? record[key] : null;
    return { color: textOrNull('color'), size: textOrNull('size'), memory: textOrNull('memory'), storage: textOrNull('storage') };
  }

  private toCents(value: string): number {
    const cents = Number(value);
    if (!Number.isSafeInteger(cents) || cents < 0) this.fail(500, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
    return cents;
  }

  private readCookieToken(request: Request): string | null {
    const header = request.headers.cookie;
    if (!header) return null;
    const value = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(CART_COOKIE + '='))?.slice(CART_COOKIE.length + 1);
    return value && /^[A-Za-z0-9_-]{40,64}$/.test(value) ? value : null;
  }

  private hashToken(token: string): string { return createHash('sha256').update(token).digest('hex'); }

  private fail(status: number, code: string, message: string): never {
    throw new HttpException({ code, message }, status);
  }

  private rethrow(error: unknown, databaseMessage: string): never {
    if (error instanceof HttpException) throw error;
    const candidate = typeof error === 'object' && error !== null ? error as { code?: unknown; driverError?: { code?: unknown } } : {};
    const nestedCode = candidate.driverError?.code;
    const code = typeof candidate.code === 'string' ? candidate.code : typeof nestedCode === 'string' ? nestedCode : '';
    if (code === 'ER_DUP_ENTRY') throw new ConflictException({ code: 'CART_CHANGED', message: 'Your cart changed. Review it before trying again.' });
    if (['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ER_CON_COUNT_ERROR'].includes(code)) {
      throw new ServiceUnavailableException({ code: 'CHECKOUT_UNAVAILABLE', message: databaseMessage });
    }
    throw new HttpException({ code: 'INTERNAL_ERROR', message: 'Unable to complete your request. Please try again later.' }, 500);
  }
}
