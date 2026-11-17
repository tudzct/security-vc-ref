import { createHash, createHmac, randomUUID } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, QueryFailedError, Repository } from 'typeorm';
import { ShoppingCartEntity } from '../cart/entities/shopping-cart.entity';
import { ShoppingCartItemEntity } from '../cart/entities/shopping-cart-item.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CheckoutError } from './checkout-error';
import type { CheckoutAddressDto, CreateCheckoutQuoteDto } from './dto/checkout.dto';
import { CheckoutQuoteEntity, type CheckoutAddressSnapshot } from './entities/checkout-quote.entity';
import { CheckoutQuoteItemEntity } from './entities/checkout-quote-item.entity';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderFulfillmentEntity } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEventEntity } from './entities/order-fulfillment-event.entity';

const cartLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const quoteLifetimeMs = 15 * 60 * 1000;
const quoteRetentionMs = 7 * 24 * 60 * 60 * 1000;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const shippingCents = 500;
const discountCents = 0;
const taxCents = 0;
const supportedCities = new Set(['SAN_FRANCISCO', 'LOS_ANGELES']);

type ItemOptions = { color: string | null; size: string | null; memory: string | null; storage: string | null };
type CheckoutItem = {
  productId: string;
  variantId: string;
  name: string;
  categoryName: string | null;
  options: ItemOptions;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};
type OrderConfirmation = {
  id: string;
  orderNumber: string;
  quoteId: string;
  status: 'PLACED';
  paymentMethod: 'CASH_ON_DELIVERY';
  paymentStatus: 'UNPAID';
  currency: 'USD';
  total: number;
  placedAt: string;
};

@Injectable()
export class CheckoutService {
  private readonly sessionHmacSecret: string;

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(CheckoutQuoteEntity) private readonly quotes: Repository<CheckoutQuoteEntity>,
    config: ConfigService,
  ) {
    this.sessionHmacSecret = config.getOrThrow<string>('app.sessionHmacSecret');
  }

  getOptions() {
    return {
      message: 'Checkout options retrieved.',
      data: {
        countries: [{
          code: 'US',
          name: 'United States',
          regions: [{
            code: 'CA',
            name: 'California',
            cities: [
              { code: 'SAN_FRANCISCO', name: 'San Francisco' },
              { code: 'LOS_ANGELES', name: 'Los Angeles' },
            ],
          }],
        }],
        paymentMethods: [
          { code: 'CASH_ON_DELIVERY', enabled: true },
          { code: 'VENMO', enabled: false },
          { code: 'PAYPAL', enabled: false },
          { code: 'AMAZON_PAY', enabled: false },
          { code: 'CARD', enabled: false },
        ],
        pricing: { currency: 'USD', shipping: shippingCents, discount: discountCents, tax: taxCents },
      },
    };
  }

  async createQuote(browserToken: string | null, sessionCredential: string | null, input: CreateCheckoutQuoteDto) {
    validateConditionalAddress(input);
    validateDelivery(input.billingAddress);
    if (input.shippingAddress) validateDelivery(input.shippingAddress);
    if (input.paymentMethod !== 'CASH_ON_DELIVERY') throw paymentUnavailable();

    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customerId = await this.resolveCustomerId(manager, sessionCredential);
        const cart = await findBrowserCart(manager, browserToken, false);
        if (!cart) throw cartEmpty();
        if (cart.revision !== input.expectedCartRevision) throw cartChanged();
        const cartItems = await manager.getRepository(ShoppingCartItemEntity).find({
          where: { cartId: cart.id },
          order: { position: 'ASC' },
        });
        if (cartItems.length === 0) throw cartEmpty();

        const quotedItems: CheckoutItem[] = [];
        for (const item of cartItems) {
          const variant = await loadVariant(manager, item.variantId, false);
          if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') {
            throw variantNotFound();
          }
          if (variant.availability !== 'IN_STOCK' || item.quantity > variant.maxQuantity) throw quantityUnavailable();
          const unitPrice = decimalToCents(variant.priceAmount);
          quotedItems.push({
            productId: variant.productId,
            variantId: variant.id,
            name: variant.product.name,
            categoryName: variant.product.category?.name ?? null,
            options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage },
            imageUrl: preferredImage(variant),
            quantity: item.quantity,
            unitPrice,
            lineTotal: unitPrice * item.quantity,
          });
        }

        const subtotal = quotedItems.reduce((sum, item) => sum + item.lineTotal, 0);
        const total = subtotal - discountCents + shippingCents + taxCents;
        const now = new Date();
        const quote = manager.create(CheckoutQuoteEntity, {
          id: randomUUID(),
          cartId: cart.id,
          cartRevision: cart.revision,
          customerId,
          ownerTokenDigest: digestToken(browserToken as string),
          state: 'READY',
          contactEmail: input.contact.email,
          contactPhone: input.contact.phone,
          billingAddress: addressSnapshot(input.billingAddress),
          shippingAddress: addressSnapshot(input.shippingAddress ?? input.billingAddress),
          shipToDifferentAddress: input.shipToDifferentAddress,
          paymentMethod: input.paymentMethod,
          orderNotes: input.orderNotes,
          currency: 'USD',
          subtotalAmount: centsToDecimal(subtotal),
          discountAmount: centsToDecimal(discountCents),
          shippingAmount: centsToDecimal(shippingCents),
          taxAmount: centsToDecimal(taxCents),
          totalAmount: centsToDecimal(total),
          expiresAt: new Date(now.getTime() + quoteLifetimeMs),
          retainUntil: new Date(now.getTime() + quoteRetentionMs),
          placedAt: null,
        });
        await manager.save(quote);
        await manager.save(quotedItems.map((item, position) => manager.create(CheckoutQuoteItemEntity, {
          quoteId: quote.id,
          position,
          ...item,
          unitPriceAmount: centsToDecimal(item.unitPrice),
          lineTotalAmount: centsToDecimal(item.lineTotal),
        })));
        return { message: 'Checkout quote created.', data: { checkout: checkoutPayload(quote, quotedItems, null) } };
      });
    } catch (error: unknown) {
      throw mapFailure(error);
    }
  }

  async getQuote(browserToken: string | null, quoteId: string) {
    try {
      const quote = await findOwnedQuote(this.quotes.manager, browserToken, quoteId, false);
      if (!quote) throw checkoutNotFound();
      const items = await this.quotes.manager.getRepository(CheckoutQuoteItemEntity).find({
        where: { quoteId: quote.id },
        order: { position: 'ASC' },
      });
      const order = await this.quotes.manager.getRepository(OrderEntity).findOne({ where: { quoteId: quote.id } });
      return {
        message: 'Checkout retrieved.',
        data: { checkout: checkoutPayload(quote, items.map(quoteItemPayload), order ? orderPayload(order) : null) },
      };
    } catch (error: unknown) {
      throw mapFailure(error);
    }
  }

  async placeOrder(browserToken: string | null, sessionCredential: string | null, quoteId: string): Promise<{
    created: boolean;
    message: string;
    data: { order: OrderConfirmation };
  }> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const quote = await findOwnedQuote(manager, browserToken, quoteId, true);
        if (!quote) throw checkoutNotFound();

        const existingOrder = await manager.getRepository(OrderEntity).findOne({ where: { quoteId: quote.id } });
        if (existingOrder) return { created: false, message: 'Order placed successfully.', data: { order: orderPayload(existingOrder) } };
        if (quote.state === 'PLACED') throw checkoutUnavailable();
        if (quote.expiresAt.getTime() <= Date.now()) throw quoteExpired();

        const currentCustomerId = await this.resolveCustomerId(manager, sessionCredential);
        if (quote.customerId && !currentCustomerId) throw unauthenticated();
        if (quote.customerId !== currentCustomerId) throw checkoutAccountChanged();

        const cart = await manager.getRepository(ShoppingCartEntity).createQueryBuilder('cart')
          .where('cart.id = :cartId', { cartId: quote.cartId })
          .setLock('pessimistic_write')
          .getOne();
        if (!cart || cart.revision !== quote.cartRevision) throw cartChanged();

        const cartItems = await manager.getRepository(ShoppingCartItemEntity).createQueryBuilder('item')
          .where('item.cartId = :cartId', { cartId: cart.id })
          .orderBy('item.position', 'ASC')
          .setLock('pessimistic_write')
          .getMany();
        if (cartItems.length === 0) throw cartEmpty();

        const quoteItems = await manager.getRepository(CheckoutQuoteItemEntity).find({
          where: { quoteId: quote.id },
          order: { position: 'ASC' },
        });
        if (!sameCartSnapshot(cartItems, quoteItems)) throw cartChanged();
        if (decimalToCents(quote.shippingAmount) !== shippingCents
          || decimalToCents(quote.discountAmount) !== discountCents
          || decimalToCents(quote.taxAmount) !== taxCents) throw quoteChanged();

        const variants: CatalogProductVariantEntity[] = [];
        for (const quoted of [...quoteItems].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
          const variant = await loadVariant(manager, quoted.variantId, true);
          if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') {
            throw variantNotFound();
          }
          if (variant.availability !== 'IN_STOCK' || variant.maxQuantity < quoted.quantity) throw quantityUnavailable();
          if (decimalToCents(variant.priceAmount) !== decimalToCents(quoted.unitPriceAmount)) throw quoteChanged();
          variants.push(variant);
        }

        const placedAt = new Date();
        const order = manager.create(OrderEntity, {
          id: randomUUID(),
          orderNumber: createOrderNumber(),
          quoteId: quote.id,
          cartId: cart.id,
          customerId: quote.customerId,
          status: 'PLACED',
          paymentMethod: 'CASH_ON_DELIVERY',
          paymentStatus: 'UNPAID',
          contactEmail: quote.contactEmail,
          contactPhone: quote.contactPhone,
          billingAddress: quote.billingAddress,
          shippingAddress: quote.shippingAddress,
          orderNotes: quote.orderNotes,
          currency: 'USD',
          subtotalAmount: quote.subtotalAmount,
          discountAmount: quote.discountAmount,
          shippingAmount: quote.shippingAmount,
          taxAmount: quote.taxAmount,
          totalAmount: quote.totalAmount,
          placedAt,
        });
        await manager.save(order);
        await manager.save(quoteItems.map((item) => manager.create(OrderItemEntity, {
          orderId: order.id,
          position: item.position,
          productId: item.productId,
          variantId: item.variantId,
          name: item.name,
          categoryName: item.categoryName,
          options: item.options,
          imageUrl: item.imageUrl,
          quantity: item.quantity,
          unitPriceAmount: item.unitPriceAmount,
          lineTotalAmount: item.lineTotalAmount,
        })));
        await manager.save(manager.create(OrderFulfillmentEntity, {
          orderId: order.id,
          status: 'ORDER_PLACED',
          expectedDeliveryDate: null,
          deliveryTimeZone: 'America/Los_Angeles',
          deliveredAt: null,
        }));
        await manager.save(manager.create(OrderFulfillmentEventEntity, {
          id: randomUUID(),
          orderId: order.id,
          sequence: 1,
          stage: 'ORDER_PLACED',
          occurredAt: placedAt,
          message: 'Your order has been placed.',
        }));

        for (const variant of variants) {
          const quoted = quoteItems.find((item) => item.variantId === variant.id);
          if (!quoted) throw checkoutUnavailable();
          variant.maxQuantity -= quoted.quantity;
          if (variant.maxQuantity === 0) variant.availability = 'OUT_OF_STOCK';
        }
        await manager.save(variants);
        await manager.getRepository(ShoppingCartItemEntity).delete({ cartId: cart.id });
        cart.revision += 1;
        cart.expiresAt = new Date(placedAt.getTime() + cartLifetimeMs);
        await manager.save(cart);
        quote.state = 'PLACED';
        quote.placedAt = placedAt;
        await manager.save(quote);

        return { created: true, message: 'Order placed successfully.', data: { order: orderPayload(order) } };
      });
    } catch (error: unknown) {
      throw mapFailure(error);
    }
  }

  private async resolveCustomerId(manager: EntityManager, credential: string | null): Promise<string | null> {
    if (!credential) return null;
    try {
      const digest = createHmac('sha256', this.sessionHmacSecret).update(credential).digest();
      const session = await manager.getRepository(BrowserSessionEntity).createQueryBuilder('session')
        .innerJoinAndSelect('session.customer', 'customer')
        .where('session.tokenDigest = :digest', { digest })
        .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
        .getOne();
      if (!session || session.customer.status !== 'ACTIVE' || !session.customer.emailVerifiedAt) return null;
      return session.customerId;
    } catch {
      throw checkoutUnavailable();
    }
  }
}

async function findBrowserCart(manager: EntityManager, token: string | null, lock: boolean): Promise<ShoppingCartEntity | null> {
  if (!token || !tokenPattern.test(token)) return null;
  const query = manager.getRepository(ShoppingCartEntity).createQueryBuilder('cart')
    .where('cart.tokenDigest = :digest', { digest: digestToken(token) });
  if (lock) query.setLock('pessimistic_write');
  const cart = await query.getOne();
  return cart && cart.expiresAt.getTime() > Date.now() ? cart : null;
}

async function findOwnedQuote(
  manager: EntityManager,
  token: string | null,
  quoteId: string,
  lock: boolean,
): Promise<CheckoutQuoteEntity | null> {
  if (!token || !tokenPattern.test(token)) return null;
  const query = manager.getRepository(CheckoutQuoteEntity).createQueryBuilder('quote')
    .where('quote.id = :quoteId', { quoteId })
    .andWhere('quote.ownerTokenDigest = :digest', { digest: digestToken(token) });
  if (lock) query.setLock('pessimistic_write');
  return query.getOne();
}

async function loadVariant(manager: EntityManager, variantId: string, lock: boolean): Promise<CatalogProductVariantEntity | null> {
  const query = manager.getRepository(CatalogProductVariantEntity).createQueryBuilder('variant')
    .leftJoinAndSelect('variant.product', 'product')
    .leftJoinAndSelect('product.category', 'category')
    .leftJoinAndSelect('variant.images', 'variantImages')
    .leftJoinAndSelect('product.images', 'productImages')
    .where('variant.id = :variantId', { variantId });
  if (lock) query.setLock('pessimistic_write');
  return query.getOne();
}

function preferredImage(variant: CatalogProductVariantEntity): string | null {
  const variantImage = [...variant.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
  const productImage = [...variant.product.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
  return variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? null;
}

function validateConditionalAddress(input: CreateCheckoutQuoteDto): void {
  if (input.shipToDifferentAddress && input.shippingAddress === null) {
    throw validationError({ shippingAddress: ['Shipping address is required when shipping to a different address.'] });
  }
  if (!input.shipToDifferentAddress && input.shippingAddress !== null) {
    throw validationError({ shippingAddress: ['Shipping address must be null when billing and shipping addresses are the same.'] });
  }
}

function validateDelivery(address: CheckoutAddressDto): void {
  if (address.countryCode !== 'US' || address.regionCode !== 'CA' || !supportedCities.has(address.cityCode)) {
    throw deliveryUnavailable();
  }
}

function addressSnapshot(address: CheckoutAddressDto): CheckoutAddressSnapshot {
  return {
    firstName: address.firstName,
    lastName: address.lastName,
    company: address.company,
    addressLine: address.addressLine,
    countryCode: address.countryCode,
    regionCode: address.regionCode,
    cityCode: address.cityCode,
    postalCode: address.postalCode,
  };
}

function checkoutPayload(quote: CheckoutQuoteEntity, items: CheckoutItem[], order: OrderConfirmation | null) {
  const status = order || quote.state === 'PLACED' ? 'PLACED' : quote.expiresAt.getTime() <= Date.now() ? 'EXPIRED' : 'READY';
  return {
    quoteId: quote.id,
    status,
    cartRevision: quote.cartRevision,
    expiresAt: quote.expiresAt.toISOString(),
    currency: 'USD' as const,
    items,
    totals: {
      subtotal: decimalToCents(quote.subtotalAmount),
      discount: decimalToCents(quote.discountAmount),
      shipping: decimalToCents(quote.shippingAmount),
      tax: decimalToCents(quote.taxAmount),
      total: decimalToCents(quote.totalAmount),
    },
    order,
  };
}

function quoteItemPayload(item: CheckoutQuoteItemEntity): CheckoutItem {
  return {
    productId: item.productId,
    variantId: item.variantId,
    name: item.name,
    categoryName: item.categoryName,
    options: item.options,
    imageUrl: item.imageUrl,
    quantity: item.quantity,
    unitPrice: decimalToCents(item.unitPriceAmount),
    lineTotal: decimalToCents(item.lineTotalAmount),
  };
}

function orderPayload(order: OrderEntity): OrderConfirmation {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    quoteId: order.quoteId,
    status: 'PLACED',
    paymentMethod: 'CASH_ON_DELIVERY',
    paymentStatus: 'UNPAID',
    currency: 'USD',
    total: decimalToCents(order.totalAmount),
    placedAt: order.placedAt.toISOString(),
  };
}

function sameCartSnapshot(cartItems: ShoppingCartItemEntity[], quoteItems: CheckoutQuoteItemEntity[]): boolean {
  if (cartItems.length !== quoteItems.length) return false;
  return cartItems.every((item, index) => {
    const quoteItem = quoteItems[index];
    return quoteItem?.position === item.position && quoteItem.variantId === item.variantId && quoteItem.quantity === item.quantity;
  });
}

function digestToken(token: string): Buffer { return createHash('sha256').update(token).digest(); }
function createOrderNumber(): string { return `CL-${randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()}`; }
function centsToDecimal(cents: number): string {
  const whole = Math.floor(cents / 100);
  return `${whole}.${String(cents % 100).padStart(2, '0')}00`;
}
function decimalToCents(value: string): number {
  const [whole, fraction = ''] = value.split('.');
  return Number(BigInt(whole) * 100n + BigInt(`${fraction}00`.slice(0, 2)));
}
function mapFailure(error: unknown): HttpException {
  if (error instanceof HttpException) return error;
  if (error instanceof QueryFailedError) return checkoutUnavailable();
  return new CheckoutError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
}
function validationError(errors?: Record<string, string[]>): CheckoutError { return new CheckoutError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors); }
function checkoutNotFound(): CheckoutError { return new CheckoutError(HttpStatus.NOT_FOUND, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.'); }
function variantNotFound(): CheckoutError { return new CheckoutError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'); }
function cartEmpty(): CheckoutError { return new CheckoutError(HttpStatus.CONFLICT, 'CART_EMPTY', 'Your cart is empty.'); }
function cartChanged(): CheckoutError { return new CheckoutError(HttpStatus.CONFLICT, 'CART_CHANGED', 'Your cart changed. Review it before trying again.'); }
function quantityUnavailable(): CheckoutError { return new CheckoutError(HttpStatus.CONFLICT, 'QUANTITY_UNAVAILABLE', 'The requested quantity is not available. Review your cart.'); }
function quoteExpired(): CheckoutError { return new CheckoutError(HttpStatus.CONFLICT, 'QUOTE_EXPIRED', 'Your checkout quote has expired. Review a new quote before placing your order.'); }
function quoteChanged(): CheckoutError { return new CheckoutError(HttpStatus.CONFLICT, 'QUOTE_CHANGED', 'Checkout prices have changed. Review a new quote before placing your order.'); }
function deliveryUnavailable(): CheckoutError { return new CheckoutError(HttpStatus.UNPROCESSABLE_ENTITY, 'DELIVERY_UNAVAILABLE', 'This address is outside the supported delivery area.'); }
function paymentUnavailable(): CheckoutError { return new CheckoutError(HttpStatus.UNPROCESSABLE_ENTITY, 'PAYMENT_METHOD_UNAVAILABLE', 'This payment method is not available.'); }
function checkoutUnavailable(): CheckoutError { return new CheckoutError(HttpStatus.SERVICE_UNAVAILABLE, 'CHECKOUT_UNAVAILABLE', 'Checkout is temporarily unavailable. Please try again later.'); }
function checkoutAccountChanged(): CheckoutError { return new CheckoutError(HttpStatus.CONFLICT, 'CHECKOUT_ACCOUNT_CHANGED', 'Your checkout account changed. Review a new quote before placing your order.'); }
function unauthenticated(): CheckoutError { return new CheckoutError(HttpStatus.UNAUTHORIZED, 'UNAUTHENTICATED', 'You must sign in to continue.'); }
