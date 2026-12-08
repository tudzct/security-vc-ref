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
import { OrderFulfillmentEntity, type FulfillmentStage } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEventEntity } from './entities/order-fulfillment-event.entity';
import { CreateQuoteDto, type CheckoutAddressDto, type CheckoutContactDto, PlaceOrderDto } from './dto/create-quote.dto';
import { TrackOrderDto } from './dto/track-order.dto';
import { AuthService } from '../auth/auth.service';

const CART_COOKIE = 'clicon_cart';
const CART_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const QUOTE_LIFETIME_MS = 15 * 60 * 1000;
const SHIPPING_CENTS = 500;
const TRACKING_NOT_FOUND_MESSAGE = 'No matching order is available. Check your order number and billing email in the browser used at checkout.';
const TRACKING_UNAVAILABLE_MESSAGE = 'Order tracking is temporarily unavailable. Please try again later.';
const FULFILLMENT_STAGES: readonly FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];

interface QuoteItemView {
  productId: string;
  variantId: string;
  name: string;
  categoryName: string | null;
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
  constructor(private readonly dataSource: DataSource, private readonly authService: AuthService) {}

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

  async createQuote(request: Request, response: Response, dto: CreateQuoteDto): Promise<CheckoutOperationResponse> {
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
        const account = await this.authService.resolveOptionalAuthenticatedCustomer(request, response);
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
            categoryName: variant.product.category?.name ?? null,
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
          id: quoteId, accountId: account?.id ?? null, browserContextTokenHash: tokenHash, cartIdSnapshot: cart.id, cartRevision: cart.revision,
          contactSnapshot: contact, billingAddressSnapshot: billing, shippingAddressSnapshot: shipping,
          paymentMethod: 'CASH_ON_DELIVERY', orderNotes: notes, currency: 'USD',
          subtotalCents: String(subtotal), discountCents: '0', shippingCents: String(SHIPPING_CENTS), taxCents: '0', totalCents: String(total),
          expiresAt: new Date(now.getTime() + QUOTE_LIFETIME_MS),
        }));
        const itemRepository = manager.getRepository(CheckoutQuoteItemEntity);
        await itemRepository.save(snapshot.map((item, position) => itemRepository.create({
          quoteId, position, productIdSnapshot: item.productId, variantIdSnapshot: item.variantId,
          nameSnapshot: item.name, categoryNameSnapshot: item.categoryName, optionsSnapshot: item.options, imageUrlSnapshot: item.imageUrl,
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

  async getAccountOrderDetails(request: Request, response: Response, orderId: string): Promise<CheckoutOperationResponse> {
    let accountId: string;
    try {
      accountId = (await this.authService.getAuthenticatedCustomer(request, response)).id;
    } catch (error: unknown) {
      if (error instanceof HttpException && error.getStatus() === 401) throw error;
      this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
    }
    return this.readOrderDetails({ id: orderId, accountId });
  }

  async getCheckoutOrderDetails(request: Request, orderId: string): Promise<CheckoutOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) this.fail(404, 'ORDER_NOT_FOUND', 'This order is not available.');
    return this.readOrderDetails({ id: orderId, browserContextTokenHash: this.hashToken(token) }, true);
  }

  private async readOrderDetails(
    where: { id: string; accountId?: string; browserContextTokenHash?: string },
    browserWindow = false,
  ): Promise<CheckoutOperationResponse> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const order = await manager.getRepository(OrderEntity).findOne({
          where,
          relations: { quote: true, items: true, fulfillment: { events: true } },
        });
        if (!order) this.fail(404, 'ORDER_NOT_FOUND', 'This order is not available.');
        if (browserWindow && Date.now() > order.placedAt.getTime() + 7 * 24 * 60 * 60 * 1000) {
          this.fail(404, 'ORDER_NOT_FOUND', 'This order is not available.');
        }
        const quote = order.quote;
        const fulfillment = order.fulfillment;
        if (!quote || !fulfillment || !Array.isArray(order.items) || order.items.length === 0) {
          this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
        }
        const items = [...order.items].sort((left, right) => left.position - right.position);
        const itemViews = items.map((item) => {
          const quantity = item.quantity;
          const unitPrice = this.toCents(item.unitPriceCents);
          const lineTotal = this.toCents(item.lineTotalCents);
          const productId = item.productIdSnapshot;
          const variantId = item.variantIdSnapshot;
          if (!this.isUuid(productId) || !this.isUuid(variantId) || !Number.isSafeInteger(quantity) || quantity < 1 ||
            lineTotal !== quantity * unitPrice || typeof item.nameSnapshot !== 'string' || !item.nameSnapshot.trim() ||
            !(item.categoryNameSnapshot === null || typeof item.categoryNameSnapshot === 'string') ||
            !(item.imageUrlSnapshot === null || typeof item.imageUrlSnapshot === 'string')) {
            this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
          }
          return {
            productId, variantId, name: item.nameSnapshot, categoryName: item.categoryNameSnapshot,
            options: this.normalizeOptions(item.optionsSnapshot), imageUrl: item.imageUrlSnapshot,
            quantity, unitPrice, lineTotal,
          };
        });
        const itemCount = itemViews.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = this.toCents(quote.subtotalCents);
        const discount = this.toCents(quote.discountCents);
        const shipping = this.toCents(quote.shippingCents);
        const tax = this.toCents(quote.taxCents);
        const total = this.toCents(order.totalCents);
        const calculatedSubtotal = itemViews.reduce((sum, item) => sum + item.lineTotal, 0);
        if (!this.isUuid(order.id) || typeof order.orderNumber !== 'string' || !order.orderNumber.trim() ||
          !Number.isSafeInteger(itemCount) || itemCount < 1 || !Number.isSafeInteger(calculatedSubtotal) || calculatedSubtotal !== subtotal ||
          !Number.isSafeInteger(subtotal - discount + shipping + tax) || subtotal - discount + shipping + tax !== total ||
          this.toCents(quote.totalCents) !== total || order.status !== 'PLACED' || order.paymentMethod !== 'CASH_ON_DELIVERY' ||
          order.paymentStatus !== 'UNPAID' || order.currency !== 'USD' || !(order.placedAt instanceof Date) ||
          !Number.isFinite(order.placedAt.getTime()) || !(order.orderNotes === null || typeof order.orderNotes === 'string')) {
          this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
        }
        const billingAddress = this.readAddressSnapshot(order.billingAddressSnapshot);
        const shippingAddress = this.readAddressSnapshot(order.shippingAddressSnapshot);
        const contact = this.readContactSnapshot(order.contactSnapshot);
        const tracking = this.buildTrackingSnapshot(order, fulfillment);
        if (!Array.isArray(tracking.events)) {
          this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
        }
        return {
          message: 'Order details retrieved.',
          data: { order: {
            id: order.id,
            orderNumber: order.orderNumber,
            orderStatus: order.status,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            placedAt: order.placedAt.toISOString(),
            currency: order.currency,
            itemCount,
            items: itemViews,
            totals: { subtotal, discount, shipping, tax, total },
            billingAddress,
            shippingAddress,
            contact,
            orderNotes: order.orderNotes,
            tracking: {
              fulfillmentStatus: tracking.fulfillmentStatus,
              expectedDeliveryDate: tracking.expectedDeliveryDate,
              deliveryTimeZone: tracking.deliveryTimeZone,
              deliveredAt: tracking.deliveredAt,
              events: tracking.events,
            },
          } },
        };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException && error.getStatus() === 404) throw error;
      this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
    }
  }

  async placeOrder(request: Request, response: Response, dto: PlaceOrderDto): Promise<CheckoutOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) this.fail(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.');
    const tokenHash = this.hashToken(token);
    try {
      const placement = await this.dataSource.transaction(async (manager) => {
        const quotes = manager.getRepository(CheckoutQuoteEntity);
        const quote = await quotes.createQueryBuilder('quote')
          .where('quote.id = :quoteId AND quote.browser_context_token_hash = :tokenHash', { quoteId: dto.quoteId, tokenHash })
          .setLock('pessimistic_write')
          .getOne();
        if (!quote) this.fail(404, 'CHECKOUT_NOT_FOUND', 'This checkout is not available.');
        const existing = await manager.getRepository(OrderEntity).findOne({ where: { quoteId: quote.id }, relations: { items: true } });
        if (existing) return { created: false, order: existing };
        const account = await this.authService.resolveOptionalAuthenticatedCustomer(request, response);
        if (quote.accountId !== (account?.id ?? null)) {
          if (quote.accountId && !account) this.fail(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
          this.fail(409, 'CHECKOUT_ACCOUNT_CHANGED', 'Your checkout account changed. Review a new quote before placing your order.');
        }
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
            categoryNameSnapshot: quoted.categoryNameSnapshot,
            optionsSnapshot: quoted.optionsSnapshot, imageUrlSnapshot: quoted.imageUrlSnapshot,
            quantity: quoted.quantity, unitPriceCents: quoted.unitPriceCents, lineTotalCents: quoted.lineTotalCents,
          }));
        }

        const orderRepository = manager.getRepository(OrderEntity);
        const order = await orderRepository.save(orderRepository.create({
          id: orderId, accountId: quote.accountId, quoteId: quote.id, browserContextTokenHash: tokenHash,
          cartIdSnapshot: cart.id, cartRevision: cart.revision, orderNumber,
          status: 'PLACED', paymentMethod: 'CASH_ON_DELIVERY', paymentStatus: 'UNPAID', currency: 'USD',
          totalCents: quote.totalCents, contactSnapshot: quote.contactSnapshot,
          billingAddressSnapshot: quote.billingAddressSnapshot,
          shippingAddressSnapshot: quote.shippingAddressSnapshot ?? quote.billingAddressSnapshot,
          orderNotes: quote.orderNotes, placedAt: now,
        }));
        await manager.getRepository(OrderItemEntity).save(orderItems);
        const fulfillmentId = randomUUID();
        await manager.getRepository(OrderFulfillmentEntity).save(manager.getRepository(OrderFulfillmentEntity).create({
          id: fulfillmentId,
          orderId,
          fulfillmentStatus: 'ORDER_PLACED',
          expectedDeliveryDate: null,
          deliveryTimeZone: 'America/Los_Angeles',
          deliveredAt: null,
        }));
        await manager.getRepository(OrderFulfillmentEventEntity).save(manager.getRepository(OrderFulfillmentEventEntity).create({
          id: randomUUID(),
          orderFulfillmentId: fulfillmentId,
          sequence: 1,
          stage: 'ORDER_PLACED',
          occurredAt: now,
          message: 'Your order has been placed.',
        }));
        await manager.getRepository(BrowserCartItemEntity).delete({ cartId: cart.id });
        cart.revision += 1;
        cart.expiresAt = new Date(now.getTime() + CART_LIFETIME_MS);
        await manager.getRepository(BrowserCartEntity).save(cart);
        return { created: true, order };
      });
      return { message: 'Order placed successfully.', data: { order: this.orderView(placement.order) }, httpStatus: placement.created ? 201 : 200 };
    } catch (error: unknown) {
      this.rethrow(error, 'Checkout is temporarily unavailable. Please try again later.');
    }
  }

  async trackOrder(request: Request, dto: TrackOrderDto): Promise<CheckoutOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) this.fail(404, 'ORDER_NOT_FOUND', TRACKING_NOT_FOUND_MESSAGE);
    const orderNumber = dto.orderNumber.trim();
    const codePoints = [...orderNumber].length;
    if (codePoints < 1 || codePoints > 100 || /[\u0000-\u001f\u007f-\u009f]/u.test(orderNumber)) {
      this.fail(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    }
    try {
      const order = await this.dataSource.getRepository(OrderEntity).findOne({
        where: { browserContextTokenHash: this.hashToken(token), orderNumber },
        relations: { items: true, fulfillment: { events: true } },
      });
      if (!order || typeof order.contactSnapshot?.email !== 'string' ||
        order.contactSnapshot.email.trim().toLowerCase() !== dto.billingEmail.trim().toLowerCase()) {
        this.fail(404, 'ORDER_NOT_FOUND', TRACKING_NOT_FOUND_MESSAGE);
      }
      const fulfillment = order.fulfillment;
      if (!fulfillment) this.fail(503, 'TRACKING_UNAVAILABLE', TRACKING_UNAVAILABLE_MESSAGE);
      const tracking = this.buildTrackingSnapshot(order, fulfillment);
      return { message: 'Order tracking retrieved.', data: { tracking } };
    } catch (error: unknown) {
      this.rethrow(error, TRACKING_UNAVAILABLE_MESSAGE);
    }
  }

  private buildTrackingSnapshot(order: OrderEntity, fulfillment: OrderFulfillmentEntity): Record<string, unknown> {
    const unavailable = (): never => this.fail(503, 'TRACKING_UNAVAILABLE', TRACKING_UNAVAILABLE_MESSAGE);
    if (!(order.placedAt instanceof Date) || !Number.isFinite(order.placedAt.getTime()) || order.status !== 'PLACED' || order.currency !== 'USD') return unavailable();
    if (!Array.isArray(order.items) || order.items.length === 0) return unavailable();
    const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
    if (!Number.isSafeInteger(itemCount) || itemCount <= 0) return unavailable();
    const total = this.toCents(order.totalCents);
    if (typeof fulfillment.deliveryTimeZone !== 'string' || !fulfillment.deliveryTimeZone.trim()) return unavailable();
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: fulfillment.deliveryTimeZone }).format(order.placedAt);
    } catch {
      return unavailable();
    }
    const expectedDate = this.normalizeExpectedDeliveryDate(fulfillment.expectedDeliveryDate);
    if (expectedDate === undefined || !FULFILLMENT_STAGES.includes(fulfillment.fulfillmentStatus)) return unavailable();
    if (!(fulfillment.deliveredAt === null || (fulfillment.deliveredAt instanceof Date && Number.isFinite(fulfillment.deliveredAt.getTime())))) return unavailable();
    if (!Array.isArray(fulfillment.events) || fulfillment.events.length === 0) return unavailable();
    const events = [...fulfillment.events].sort((left, right) => left.sequence - right.sequence);
    let previousSequence = 0;
    let previousTime = Number.NEGATIVE_INFINITY;
    let previousStageIndex = -1;
    let firstDeliveredAt: number | null = null;
    for (let index = 0; index < events.length; index += 1) {
      const event = events[index];
      const stageIndex = FULFILLMENT_STAGES.indexOf(event.stage);
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(event.id) ||
        !Number.isInteger(event.sequence) || event.sequence <= previousSequence || stageIndex < 0 ||
        stageIndex < previousStageIndex || stageIndex > previousStageIndex + 1 ||
        !(event.occurredAt instanceof Date) || !Number.isFinite(event.occurredAt.getTime()) || event.occurredAt.getTime() < previousTime ||
        typeof event.message !== 'string' || !event.message.trim() || [...event.message].length > 500) return unavailable();
      if (index === 0 && (event.sequence !== 1 || event.stage !== 'ORDER_PLACED' || event.occurredAt.getTime() !== order.placedAt.getTime())) return unavailable();
      if (event.stage === 'DELIVERED' && firstDeliveredAt === null) firstDeliveredAt = event.occurredAt.getTime();
      previousSequence = event.sequence;
      previousTime = event.occurredAt.getTime();
      previousStageIndex = stageIndex;
    }
    if (events[events.length - 1].stage !== fulfillment.fulfillmentStatus) return unavailable();
    if (fulfillment.fulfillmentStatus === 'DELIVERED') {
      if (firstDeliveredAt === null || fulfillment.deliveredAt?.getTime() !== firstDeliveredAt) return unavailable();
    } else if (firstDeliveredAt !== null || fulfillment.deliveredAt !== null) return unavailable();

    return {
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      placedAt: order.placedAt.toISOString(),
      itemCount,
      currency: order.currency,
      total,
      fulfillmentStatus: fulfillment.fulfillmentStatus,
      expectedDeliveryDate: expectedDate,
      deliveryTimeZone: fulfillment.deliveryTimeZone,
      deliveredAt: fulfillment.deliveredAt?.toISOString() ?? null,
      events: [...events].reverse().map((event) => ({
        id: event.id,
        sequence: event.sequence,
        stage: event.stage,
        occurredAt: event.occurredAt.toISOString(),
        message: event.message,
      })),
    };
  }

  private normalizeExpectedDeliveryDate(value: string | null): string | null | undefined {
    if (value === null) return null;
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : undefined;
  }

  private isUuid(value: unknown): value is string {
    return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private readAddressSnapshot(value: unknown): CheckoutAddressSnapshot {
    if (typeof value !== 'object' || value === null) {
      this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
    }
    const candidate = value as Record<string, unknown>;
    const required = ['firstName', 'lastName', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode'];
    if (required.some((key) => typeof candidate[key] !== 'string' || !String(candidate[key]).trim()) ||
      !(candidate.company === null || typeof candidate.company === 'string')) {
      this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
    }
    return candidate as unknown as CheckoutAddressSnapshot;
  }

  private readContactSnapshot(value: unknown): CheckoutContactSnapshot {
    if (typeof value !== 'object' || value === null) {
      this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
    }
    const candidate = value as Record<string, unknown>;
    if (typeof candidate.email !== 'string' || !candidate.email.trim() || typeof candidate.phone !== 'string' || !candidate.phone.trim()) {
      this.fail(503, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.');
    }
    return { email: candidate.email, phone: candidate.phone };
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
      .leftJoinAndSelect('product.category', 'category')
      .where('variant.id = :variantId AND variant.is_published = true AND product.is_published = true', { variantId });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private quoteView(quote: CheckoutQuoteEntity, items: QuoteItemView[], status: 'READY' | 'EXPIRED' | 'PLACED', order: OrderView | null): Record<string, unknown> {
    return {
      quoteId: quote.id, status, cartRevision: quote.cartRevision, expiresAt: quote.expiresAt.toISOString(),
      accountBinding: quote.accountId ? 'ACCOUNT' : 'GUEST',
      currency: 'USD', items: items.map(({ categoryName: _categoryName, ...item }) => item), totals: {
        subtotal: this.toCents(quote.subtotalCents), discount: this.toCents(quote.discountCents),
        shipping: this.toCents(quote.shippingCents), tax: this.toCents(quote.taxCents), total: this.toCents(quote.totalCents),
      }, order,
    };
  }

  private quoteItemView(item: CheckoutQuoteItemEntity): QuoteItemView {
    return {
      productId: item.productIdSnapshot, variantId: item.variantIdSnapshot, name: item.nameSnapshot,
      categoryName: item.categoryNameSnapshot,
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
