import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In, QueryFailedError } from 'typeorm';
import { AuthError } from '../auth/auth-error';
import { AuthService } from '../auth/auth.service';
import { BrowserCart } from '../cart/entities/browser-cart.entity';
import { BrowserCartItem } from '../cart/entities/browser-cart-item.entity';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { CheckoutApiError } from './checkout-api-error';
import { AddressDto } from './dto/address.dto';
import { CreateCheckoutQuoteDto } from './dto/create-checkout-quote.dto';
import { TrackOrderDto } from './dto/track-order.dto';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { CheckoutOrderItem } from './entities/checkout-order-item.entity';
import { CheckoutOptionsSnapshot, CheckoutQuoteItem } from './entities/checkout-quote-item.entity';
import { CheckoutQuote } from './entities/checkout-quote.entity';
import { OrderFulfillment } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEvent } from './entities/order-fulfillment-event.entity';
import { FULFILLMENT_STAGES, type FulfillmentStage } from './fulfillment-stage';
import { TrackingApiError } from './tracking-api-error';

const MESSAGES = {
  checkoutNotFound: 'This checkout is not available.',
  variantNotFound: 'This product configuration is not available.',
  cartEmpty: 'Your cart is empty.',
  cartChanged: 'Your cart changed. Review it before trying again.',
  quantityUnavailable: 'The requested quantity is not available. Review your cart.',
  quoteExpired: 'Your checkout quote has expired. Review a new quote before placing your order.',
  quoteChanged: 'Checkout prices have changed. Review a new quote before placing your order.',
  deliveryUnavailable: 'This address is outside the supported delivery area.',
  paymentUnavailable: 'This payment method is not available.',
  catalogUnavailable: 'The product catalog is temporarily unavailable. Please try again later.',
  cartUnavailable: 'Your cart is temporarily unavailable. Please try again later.',
  checkoutUnavailable: 'Checkout is temporarily unavailable. Please try again later.',
  internal: 'Unable to complete your request. Please try again later.',
  orderNotFound: 'No matching order is available. Check your order number and billing email in the browser used at checkout.',
  trackingUnavailable: 'Order tracking is temporarily unavailable. Please try again later.',
} as const;

type SupportedPayment = 'CASH_ON_DELIVERY' | 'VENMO' | 'PAYPAL' | 'AMAZON_PAY' | 'CARD';
type CheckoutStatus = 'READY' | 'EXPIRED' | 'PLACED';
interface QuoteItemView {
  productId: string;
  variantId: string;
  name: string;
  options: CheckoutOptionsSnapshot;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}
interface CartSnapshot extends QuoteItemView { displayOrder: number }
interface PriceTotals { subtotal: number; discount: number; shipping: number; tax: number; total: number }

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(private readonly dataSource: DataSource, private readonly config: ConfigService, private readonly auth: AuthService) {}

  getOptions() {
    return {
      countries: [{ code: 'US', name: 'United States', regions: [{ code: 'CA', name: 'California', cities: [
        { code: 'SAN_FRANCISCO', name: 'San Francisco' }, { code: 'LOS_ANGELES', name: 'Los Angeles' },
      ] }] }],
      paymentMethods: [
        { code: 'CASH_ON_DELIVERY', enabled: true }, { code: 'VENMO', enabled: false }, { code: 'PAYPAL', enabled: false },
        { code: 'AMAZON_PAY', enabled: false }, { code: 'CARD', enabled: false },
      ],
      pricing: { currency: 'USD', shipping: this.getNumber('checkoutShippingCents'), discount: 0, tax: 0 },
    };
  }

  async createQuote(cartToken: string | undefined, currentContextToken: string | undefined, sessionToken: string | null, input: CreateCheckoutQuoteDto): Promise<{ checkout: Record<string, unknown>; contextToken: string }> {
    const contextToken = this.validToken(currentContextToken) ? currentContextToken : this.createContextToken();
    try {
      const customerId = await this.resolveOptionalCustomerId(sessionToken);
      const checkout = await this.dataSource.transaction(async (manager) => {
        const cart = await this.findCart(manager, cartToken, true);
        if (!cart || cart.expiresAt.getTime() <= Date.now()) throw new CheckoutApiError(409, 'CART_EMPTY', MESSAGES.cartEmpty);
        if (cart.revision !== input.expectedCartRevision) throw new CheckoutApiError(409, 'CART_CHANGED', MESSAGES.cartChanged);

        const lines = await manager.getRepository(BrowserCartItem).find({ where: { cartId: cart.id }, order: { displayOrder: 'ASC', id: 'ASC' } });
        if (lines.length === 0) throw new CheckoutApiError(409, 'CART_EMPTY', MESSAGES.cartEmpty);
        this.validatePayment(input.paymentMethod);
        this.validateAddress(input.billingAddress);
        if (input.shipToDifferentAddress) {
          if (!input.shippingAddress) throw this.validationError({ shippingAddress: ['A complete shipping address is required.'] });
          this.validateAddress(input.shippingAddress);
        } else if (input.shippingAddress !== null) {
          throw this.validationError({ shippingAddress: ['Shipping address must be null when separate delivery is not selected.'] });
        }

        const snapshots = await this.getCartSnapshots(manager, lines, false);
        const subtotal = this.safeSum(snapshots.map((item) => item.lineTotal));
        const shipping = this.getNumber('checkoutShippingCents');
        const totals: PriceTotals = { subtotal, discount: 0, shipping, tax: 0, total: this.safeAdd(subtotal, shipping) };
        const now = Date.now();
        const quote = manager.getRepository(CheckoutQuote).create({
          id: randomUUID(), originCartId: cart.id, originCartRevision: cart.revision, customerId,
          checkoutContextHash: this.hashToken(contextToken),
          expiresAt: new Date(now + this.getNumber('checkoutQuoteLifetimeSeconds') * 1000),
          resultAvailableUntil: new Date(now + this.getNumber('checkoutResultRetentionSeconds') * 1000),
          contactEmail: input.contact.email.trim().toLowerCase(), contactPhone: input.contact.phone.trim(), orderNotes: input.orderNotes,
          ...this.addressValues('billing', input.billingAddress), shipToDifferentAddress: input.shipToDifferentAddress,
          ...this.nullableAddressValues('shipping', input.shipToDifferentAddress ? input.shippingAddress : null),
          paymentMethod: input.paymentMethod, currency: 'USD', subtotalAmount: this.centsToDecimal(totals.subtotal),
          discountAmount: this.centsToDecimal(totals.discount), shippingAmount: this.centsToDecimal(totals.shipping),
          taxAmount: this.centsToDecimal(totals.tax), totalAmount: this.centsToDecimal(totals.total),
        });
        await manager.getRepository(CheckoutQuote).save(quote);
        const quoteItems = snapshots.map((item) => manager.getRepository(CheckoutQuoteItem).create({
          id: randomUUID(), quoteId: quote.id, displayOrder: item.displayOrder, productId: item.productId,
          variantId: item.variantId, productName: item.name, optionsSnapshot: item.options, imageUrl: item.imageUrl,
          quantity: item.quantity, unitPriceAmount: this.centsToDecimal(item.unitPrice), lineTotalAmount: this.centsToDecimal(item.lineTotal),
        }));
        await manager.getRepository(CheckoutQuoteItem).save(quoteItems);
        return this.toCheckoutView(quote, quoteItems, null, totals);
      });
      if (customerId !== null) this.logger.log(JSON.stringify({ event: 'checkout.account_binding', operation: 'quote_created', outcome: 'success' }));
      return { checkout, contextToken };
    } catch (error) {
      this.rethrow(error, MESSAGES.checkoutUnavailable);
    }
  }

  async readQuote(quoteId: string, contextToken: string | undefined): Promise<{ checkout: Record<string, unknown> }> {
    if (!this.validToken(contextToken)) throw new CheckoutApiError(404, 'CHECKOUT_NOT_FOUND', MESSAGES.checkoutNotFound);
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const quote = await this.findQuote(manager, quoteId, contextToken);
        if (!quote || quote.resultAvailableUntil.getTime() <= Date.now()) throw new CheckoutApiError(404, 'CHECKOUT_NOT_FOUND', MESSAGES.checkoutNotFound);
        const items = await manager.getRepository(CheckoutQuoteItem).find({ where: { quoteId }, order: { displayOrder: 'ASC', id: 'ASC' } });
        const order = await manager.getRepository(CheckoutOrder).findOne({ where: { quoteId } });
        const status: CheckoutStatus = order ? 'PLACED' : quote.expiresAt.getTime() <= Date.now() ? 'EXPIRED' : 'READY';
        return this.toCheckoutView(quote, items, order ? this.toOrderView(order) : null, this.quoteTotals(quote), status);
      });
      return { checkout: result };
    } catch (error) {
      this.rethrow(error, MESSAGES.checkoutUnavailable);
    }
  }

  async placeOrder(contextToken: string | undefined, cartToken: string | undefined, sessionToken: string | null, quoteId: string): Promise<{ order: Record<string, unknown>; statusCode: number }> {
    if (!this.validToken(contextToken)) throw new CheckoutApiError(404, 'CHECKOUT_NOT_FOUND', MESSAGES.checkoutNotFound);
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const quote = await this.findQuote(manager, quoteId, contextToken, true);
        if (!quote || quote.resultAvailableUntil.getTime() <= Date.now()) throw new CheckoutApiError(404, 'CHECKOUT_NOT_FOUND', MESSAGES.checkoutNotFound);
        const orders = manager.getRepository(CheckoutOrder);
        const existing = await orders.findOne({ where: { quoteId } });
        if (existing) return { order: this.toOrderView(existing), statusCode: 200, accountBound: false };
        const currentCustomerId = await this.resolveOptionalCustomerId(sessionToken);
        if (quote.customerId !== currentCustomerId) {
          if (quote.customerId !== null && currentCustomerId === null) {
            this.logger.warn(JSON.stringify({ event: 'checkout.account_binding', operation: 'first_placement', outcome: 'unauthenticated', status: 401 }));
            throw new CheckoutApiError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
          }
          this.logger.warn(JSON.stringify({ event: 'checkout.account_binding', operation: 'first_placement', outcome: 'account_changed', status: 409 }));
          throw new CheckoutApiError(409, 'CHECKOUT_ACCOUNT_CHANGED', 'Your checkout account changed. Review a new quote before placing your order.');
        }
        if (quote.expiresAt.getTime() <= Date.now()) throw new CheckoutApiError(409, 'QUOTE_EXPIRED', MESSAGES.quoteExpired);

        const cart = await this.findCart(manager, cartToken, true);
        if (!cart || cart.expiresAt.getTime() <= Date.now() || cart.id !== quote.originCartId || cart.revision !== quote.originCartRevision) {
          throw new CheckoutApiError(409, 'CART_CHANGED', MESSAGES.cartChanged);
        }
        const cartLines = await manager.getRepository(BrowserCartItem).find({ where: { cartId: cart.id }, order: { displayOrder: 'ASC', id: 'ASC' } });
        if (cartLines.length === 0) throw new CheckoutApiError(409, 'CART_CHANGED', MESSAGES.cartChanged);
        const quoteItems = await manager.getRepository(CheckoutQuoteItem).find({ where: { quoteId }, order: { displayOrder: 'ASC', id: 'ASC' } });
        if (cartLines.length !== quoteItems.length) throw new CheckoutApiError(409, 'CART_CHANGED', MESSAGES.cartChanged);
        const snapshots = await this.getCartSnapshots(manager, cartLines, true);
        this.assertQuoteMatchesCart(quote, quoteItems, snapshots);
        const numberPrefix = this.config.getOrThrow<string>('app.checkoutOrderNumberPrefix');
        const placedAt = new Date();
        let order: CheckoutOrder | null = null;
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const number = `${numberPrefix}-${randomBytes(10).toString('hex').toUpperCase()}`;
          const candidate = orders.create({
            id: randomUUID(), quoteId: quote.id, originCartId: quote.originCartId, originCartRevision: quote.originCartRevision, customerId: quote.customerId,
            orderNumber: number, status: 'PLACED', paymentMethod: 'CASH_ON_DELIVERY', paymentStatus: 'UNPAID', currency: 'USD',
            subtotalAmount: quote.subtotalAmount, discountAmount: quote.discountAmount, shippingAmount: quote.shippingAmount,
            taxAmount: quote.taxAmount, totalAmount: quote.totalAmount, placedAt,
            contactEmail: quote.contactEmail, contactPhone: quote.contactPhone, orderNotes: quote.orderNotes,
            ...this.orderAddressValues(quote),
          });
          try {
            order = await orders.save(candidate);
            break;
          } catch (error) {
            if (!this.isDuplicateKey(error) || attempt === 4) throw error;
          }
        }
        if (!order) throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);

        const orderItems = quoteItems.map((item) => manager.getRepository(CheckoutOrderItem).create({
          id: randomUUID(), orderId: order.id, displayOrder: item.displayOrder, productId: item.productId,
          variantId: item.variantId, productName: item.productName, optionsSnapshot: item.optionsSnapshot,
          imageUrl: item.imageUrl, quantity: item.quantity, unitPriceAmount: item.unitPriceAmount, lineTotalAmount: item.lineTotalAmount,
        }));
        await manager.getRepository(CheckoutOrderItem).save(orderItems);

        await manager.getRepository(OrderFulfillment).save(manager.getRepository(OrderFulfillment).create({
          id: randomUUID(), orderId: order.id, fulfillmentStatus: 'ORDER_PLACED', expectedDeliveryDate: null,
          deliveryTimeZone: 'America/Los_Angeles', deliveredAt: null,
        }));
        await manager.getRepository(OrderFulfillmentEvent).save(manager.getRepository(OrderFulfillmentEvent).create({
          id: randomUUID(), orderId: order.id, sequence: 1, stage: 'ORDER_PLACED', occurredAt: placedAt,
          message: 'Your order has been placed.',
        }));

        const variantRepository = manager.getRepository(ProductVariant);
        for (const snapshot of snapshots) {
          const variant = snapshot.variant;
          if (variant.availableQuantity < snapshot.quantity) throw new CheckoutApiError(409, 'QUANTITY_UNAVAILABLE', MESSAGES.quantityUnavailable);
          variant.availableQuantity -= snapshot.quantity;
          await variantRepository.save(variant);
        }
        const cartDelete = await manager.getRepository(BrowserCartItem).delete({ cartId: cart.id });
        if (cartDelete.affected !== cartLines.length) {
          throw new CheckoutApiError(409, 'CART_CHANGED', MESSAGES.cartChanged);
        }
        cart.revision += 1;
        await manager.getRepository(BrowserCart).save(cart);
        return { order: this.toOrderView(order), statusCode: 201, accountBound: quote.customerId !== null };
      });
      if (result.accountBound) this.logger.log(JSON.stringify({ event: 'checkout.account_binding', operation: 'first_placement', outcome: 'success', status: result.statusCode }));
      return { order: result.order, statusCode: result.statusCode };
    } catch (error) {
      this.rethrow(error, MESSAGES.checkoutUnavailable);
    }
  }

  async trackOrder(contextToken: string | undefined, input: TrackOrderDto): Promise<Record<string, unknown>> {
    if (!this.validToken(contextToken)) {
      this.logger.warn(JSON.stringify({ event: 'order_tracking_lookup', outcome: 'failure', category: 'context_missing', status: 404 }));
      throw new TrackingApiError(404, MESSAGES.orderNotFound);
    }
    try {
      const order = await this.dataSource.getRepository(CheckoutOrder).createQueryBuilder('order')
        .innerJoin(CheckoutQuote, 'quote', 'quote.id = order.quoteId')
        .where('order.orderNumber = :orderNumber', { orderNumber: input.orderNumber.trim() })
        .andWhere('LOWER(order.contactEmail) = :billingEmail', { billingEmail: input.billingEmail.trim().toLowerCase() })
        .andWhere('quote.checkoutContextHash = :contextHash', { contextHash: this.hashToken(contextToken) })
        .getOne();
      if (!order) throw new TrackingApiError(404, MESSAGES.orderNotFound);

      const [fulfillment, events, items] = await Promise.all([
        this.dataSource.getRepository(OrderFulfillment).findOne({ where: { orderId: order.id } }),
        this.dataSource.getRepository(OrderFulfillmentEvent).find({ where: { orderId: order.id }, order: { sequence: 'DESC' } }),
        this.dataSource.getRepository(CheckoutOrderItem).find({ where: { orderId: order.id } }),
      ]);
      const tracking = this.toTrackingView(order, fulfillment, events, items);
      this.logger.log(JSON.stringify({ event: 'order_tracking_lookup', outcome: 'success', status: 200 }));
      return tracking;
    } catch (error) {
      if (error instanceof TrackingApiError) {
        this.logger.warn(JSON.stringify({ event: 'order_tracking_lookup', outcome: 'failure', category: 'lookup_or_data_rejected', status: error.getStatus() }));
        throw error;
      }
      if (error instanceof QueryFailedError) {
        this.logger.warn(JSON.stringify({ event: 'order_tracking_lookup', outcome: 'failure', category: 'dependency_unavailable', status: 503 }));
        throw new TrackingApiError(503, MESSAGES.trackingUnavailable);
      }
      this.logger.error(JSON.stringify({ event: 'order_tracking_lookup', outcome: 'failure', category: 'internal_error', status: 500 }));
      throw new TrackingApiError(500, MESSAGES.internal);
    }
  }

  private async getCartSnapshots(manager: EntityManager, lines: BrowserCartItem[], lockVariants: boolean): Promise<Array<CartSnapshot & { variant: ProductVariant }>> {
    try {
    const variantIds = [...new Set(lines.map((line) => line.variantId))].sort();
    const variantQuery = manager.getRepository(ProductVariant).createQueryBuilder('variant')
      .where('variant.id IN (:...variantIds)', { variantIds })
      .andWhere('variant.publicationStatus = :published', { published: 'PUBLISHED' })
      .orderBy('variant.id', 'ASC');
    if (lockVariants) variantQuery.setLock('pessimistic_write');
    const variants = await variantQuery.getMany();
    const variantById = new Map(variants.map((variant) => [variant.id, variant]));
    const productIds = [...new Set(variants.map((variant) => variant.productId))].sort();
    const products = productIds.length ? await manager.getRepository(Product).find({ where: { id: In(productIds), publicationStatus: 'PUBLISHED' } }) : [];
    const productById = new Map(products.map((product) => [product.id, product]));
    const validVariants = variants.filter((variant) => productById.has(variant.productId));
    const validVariantIds = validVariants.map((variant) => variant.id);
    const variantImages = validVariantIds.length ? await manager.getRepository(ProductVariantImage).find({
      where: { variantId: In(validVariantIds) }, order: { displayOrder: 'ASC', id: 'ASC' },
    }) : [];
    const productImages = productIds.length ? await manager.getRepository(ProductImage).find({
      where: { productId: In(productIds) }, order: { displayOrder: 'ASC', id: 'ASC' },
    }) : [];
    const variantImageById = new Map<string, string>();
    for (const image of variantImages) if (!variantImageById.has(image.variantId)) variantImageById.set(image.variantId, image.imageUrl);
    const productImageById = new Map<string, string>();
    for (const image of productImages) if (!productImageById.has(image.productId)) productImageById.set(image.productId, image.imageUrl);

    const snapshots: Array<CartSnapshot & { variant: ProductVariant }> = [];
    for (const line of lines) {
      const variant = variantById.get(line.variantId);
      const product = variant ? productById.get(variant.productId) : undefined;
      if (!variant || !product) throw new CheckoutApiError(404, 'VARIANT_NOT_FOUND', MESSAGES.variantNotFound);
      if (variant.availableQuantity === 0 || line.quantity > Math.min(variant.availableQuantity, 99)) {
        throw new CheckoutApiError(409, 'QUANTITY_UNAVAILABLE', MESSAGES.quantityUnavailable);
      }
      const unitPrice = this.safeInteger(variant.priceCents);
      const lineTotal = this.safeMultiply(unitPrice, line.quantity);
      snapshots.push({
        displayOrder: line.displayOrder, productId: product.id, variantId: variant.id, name: product.name,
        options: { color: variant.optionColor, size: variant.optionSize, memory: variant.optionMemory, storage: variant.optionStorage },
        imageUrl: variantImageById.get(variant.id) ?? productImageById.get(product.id) ?? null,
        quantity: line.quantity, unitPrice, lineTotal, variant,
      });
    }
    return snapshots;
    } catch (error) {
      if (error instanceof CheckoutApiError) throw error;
      if (error instanceof QueryFailedError) throw new CheckoutApiError(503, 'CATALOG_UNAVAILABLE', MESSAGES.catalogUnavailable);
      throw error;
    }
  }

  private assertQuoteMatchesCart(quote: CheckoutQuote, quoteItems: CheckoutQuoteItem[], snapshots: CartSnapshot[]): void {
    const quoteSubtotal = this.decimalToCents(quote.subtotalAmount);
    const currentSubtotal = this.safeSum(snapshots.map((item) => item.lineTotal));
    if (quoteItems.length !== snapshots.length || quoteSubtotal !== currentSubtotal ||
      this.decimalToCents(quote.shippingAmount) !== this.getNumber('checkoutShippingCents') ||
      this.decimalToCents(quote.discountAmount) !== 0 || this.decimalToCents(quote.taxAmount) !== 0) {
      throw new CheckoutApiError(409, 'QUOTE_CHANGED', MESSAGES.quoteChanged);
    }
    const savedByVariant = new Map(quoteItems.map((item) => [item.variantId, item]));
    for (const item of snapshots) {
      const saved = savedByVariant.get(item.variantId);
      if (!saved || saved.quantity !== item.quantity) throw new CheckoutApiError(409, 'CART_CHANGED', MESSAGES.cartChanged);
      if (this.decimalToCents(saved.unitPriceAmount) !== item.unitPrice || this.decimalToCents(saved.lineTotalAmount) !== item.lineTotal) {
        throw new CheckoutApiError(409, 'QUOTE_CHANGED', MESSAGES.quoteChanged);
      }
    }
  }

  private async findCart(manager: EntityManager, browserToken: string | undefined, lock: boolean): Promise<BrowserCart | null> {
    if (!this.validToken(browserToken)) return null;
    try {
      const query = manager.getRepository(BrowserCart).createQueryBuilder('cart')
        .where('cart.browserTokenHash = :tokenHash', { tokenHash: this.hashToken(browserToken) });
      if (lock) query.setLock('pessimistic_write');
      return await query.getOne();
    } catch (error) {
      if (error instanceof QueryFailedError) throw new CheckoutApiError(503, 'CART_UNAVAILABLE', MESSAGES.cartUnavailable);
      throw error;
    }
  }

  private async findQuote(manager: EntityManager, quoteId: string, contextToken: string, lock = false): Promise<CheckoutQuote | null> {
    const query = manager.getRepository(CheckoutQuote).createQueryBuilder('quote')
      .addSelect('quote.checkoutContextHash')
      .where('quote.id = :quoteId', { quoteId })
      .andWhere('quote.checkoutContextHash = :contextHash', { contextHash: this.hashToken(contextToken) });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private toCheckoutView(quote: CheckoutQuote, items: CheckoutQuoteItem[], order: Record<string, unknown> | null, totals: PriceTotals, forcedStatus?: CheckoutStatus): Record<string, unknown> {
    const status = forcedStatus ?? (order ? 'PLACED' : quote.expiresAt.getTime() <= Date.now() ? 'EXPIRED' : 'READY');
    return {
      quoteId: quote.id, status, cartRevision: quote.originCartRevision, expiresAt: quote.expiresAt.toISOString(), currency: 'USD',
      items: items.map((item) => this.toQuoteItemView(item)),
      totals: { subtotal: totals.subtotal, discount: totals.discount, shipping: totals.shipping, tax: totals.tax, total: totals.total },
      order,
    };
  }

  private toQuoteItemView(item: CheckoutQuoteItem): QuoteItemView {
    return {
      productId: item.productId, variantId: item.variantId, name: item.productName, options: item.optionsSnapshot,
      imageUrl: item.imageUrl, quantity: item.quantity, unitPrice: this.decimalToCents(item.unitPriceAmount),
      lineTotal: this.decimalToCents(item.lineTotalAmount),
    };
  }

  private toOrderView(order: CheckoutOrder): Record<string, unknown> {
    return {
      id: order.id, orderNumber: order.orderNumber, quoteId: order.quoteId, status: order.status,
      paymentMethod: order.paymentMethod, paymentStatus: order.paymentStatus, currency: order.currency,
      total: this.decimalToCents(order.totalAmount), placedAt: order.placedAt.toISOString(),
    };
  }

  private toTrackingView(order: CheckoutOrder, fulfillment: OrderFulfillment | null, events: OrderFulfillmentEvent[], items: CheckoutOrderItem[]): Record<string, unknown> {
    const unavailable = (): never => { throw new TrackingApiError(503, MESSAGES.trackingUnavailable); };
    const placedAt = order.placedAt;
    if (!fulfillment || order.status !== 'PLACED' || order.currency !== 'USD' || !(placedAt instanceof Date) || !Number.isFinite(placedAt.getTime())) return unavailable();
    if (!events.length || !items.length) return unavailable();

    const dateValue = fulfillment.expectedDeliveryDate;
    let expectedDeliveryDate: string | null = null;
    if (dateValue !== null) {
      if (dateValue instanceof Date && !Number.isFinite(dateValue.getTime())) return unavailable();
      expectedDeliveryDate = dateValue instanceof Date ? dateValue.toISOString().slice(0, 10) : dateValue;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expectedDeliveryDate)) return unavailable();
      const parsedDate = new Date(`${expectedDeliveryDate}T00:00:00.000Z`);
      if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== expectedDeliveryDate) return unavailable();
    }
    try { new Intl.DateTimeFormat('en-US', { timeZone: fulfillment.deliveryTimeZone }).format(placedAt); } catch { return unavailable(); }

    let itemCount = 0;
    for (const item of items) {
      if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) return unavailable();
      itemCount += item.quantity;
      if (!Number.isSafeInteger(itemCount)) return unavailable();
    }
    if (itemCount < 1) return unavailable();
    const amount = /^(\d+)\.(\d{4})$/.exec(order.totalAmount);
    if (!amount || amount[2].slice(2) !== '00') return unavailable();
    const total = Number(amount[1]) * 100 + Number(amount[2].slice(0, 2));
    if (!Number.isSafeInteger(total) || total < 0) return unavailable();

    const rank = new Map<FulfillmentStage, number>(FULFILLMENT_STAGES.map((stage, index) => [stage, index]));
    const ascending = [...events].reverse();
    let priorRank = -1;
    let priorTime = Number.NEGATIVE_INFINITY;
    let firstDeliveredAt: number | null = null;
    for (let index = 0; index < ascending.length; index += 1) {
      const event = ascending[index];
      const stageRank = rank.get(event.stage);
      const eventTime = event.occurredAt instanceof Date ? event.occurredAt.getTime() : Number.NaN;
      const messageLength = typeof event.message === 'string' ? Array.from(event.message).length : 0;
      if (stageRank === undefined || !Number.isSafeInteger(event.sequence) || event.sequence < 1 ||
        (index > 0 && event.sequence <= ascending[index - 1].sequence) || !Number.isFinite(eventTime) || eventTime < priorTime ||
        stageRank < priorRank || stageRank > priorRank + 1 || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(event.id) ||
        messageLength < 1 || messageLength > 500) return unavailable();
      if (event.sequence === 1 && (event.stage !== 'ORDER_PLACED' || eventTime !== placedAt.getTime())) return unavailable();
      if (event.stage === 'DELIVERED' && firstDeliveredAt === null) firstDeliveredAt = eventTime;
      priorRank = stageRank;
      priorTime = eventTime;
    }
    if (ascending[0].sequence !== 1 || ascending[ascending.length - 1].stage !== fulfillment.fulfillmentStatus) return unavailable();
    const deliveredAt = fulfillment.deliveredAt;
    if (fulfillment.fulfillmentStatus === 'DELIVERED') {
      if (!(deliveredAt instanceof Date) || !Number.isFinite(deliveredAt.getTime()) || firstDeliveredAt === null || deliveredAt.getTime() !== firstDeliveredAt) return unavailable();
    } else if (deliveredAt !== null || firstDeliveredAt !== null) return unavailable();

    return {
      orderNumber: order.orderNumber,
      orderStatus: 'PLACED',
      placedAt: placedAt.toISOString(),
      itemCount,
      currency: 'USD',
      total,
      fulfillmentStatus: fulfillment.fulfillmentStatus,
      expectedDeliveryDate,
      deliveryTimeZone: fulfillment.deliveryTimeZone,
      deliveredAt: deliveredAt?.toISOString() ?? null,
      events: events.map((event) => ({ id: event.id, sequence: event.sequence, stage: event.stage, occurredAt: event.occurredAt.toISOString(), message: event.message })),
    };
  }

  private quoteTotals(quote: CheckoutQuote): PriceTotals {
    return {
      subtotal: this.decimalToCents(quote.subtotalAmount), discount: this.decimalToCents(quote.discountAmount),
      shipping: this.decimalToCents(quote.shippingAmount), tax: this.decimalToCents(quote.taxAmount), total: this.decimalToCents(quote.totalAmount),
    };
  }

  private validateAddress(address: AddressDto): void {
    if (address.countryCode !== 'US' || address.regionCode !== 'CA' || !['SAN_FRANCISCO', 'LOS_ANGELES'].includes(address.cityCode)) {
      throw new CheckoutApiError(422, 'DELIVERY_UNAVAILABLE', MESSAGES.deliveryUnavailable);
    }
  }

  private validatePayment(paymentMethod: string): asserts paymentMethod is SupportedPayment {
    if (paymentMethod !== 'CASH_ON_DELIVERY') throw new CheckoutApiError(422, 'PAYMENT_METHOD_UNAVAILABLE', MESSAGES.paymentUnavailable);
  }

  private validationError(errors: Record<string, string[]>): CheckoutApiError {
    return new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors);
  }

  private addressValues(prefix: 'billing', address: AddressDto): Record<string, string | null> {
    return {
      [`${prefix}FirstName`]: address.firstName, [`${prefix}LastName`]: address.lastName, [`${prefix}Company`]: address.company,
      [`${prefix}AddressLine`]: address.addressLine, [`${prefix}CountryCode`]: address.countryCode,
      [`${prefix}RegionCode`]: address.regionCode, [`${prefix}CityCode`]: address.cityCode, [`${prefix}PostalCode`]: address.postalCode,
    };
  }

  private nullableAddressValues(prefix: 'shipping', address: AddressDto | null): Record<string, string | null> {
    return {
      [`${prefix}FirstName`]: address?.firstName ?? null, [`${prefix}LastName`]: address?.lastName ?? null,
      [`${prefix}Company`]: address?.company ?? null, [`${prefix}AddressLine`]: address?.addressLine ?? null,
      [`${prefix}CountryCode`]: address?.countryCode ?? null, [`${prefix}RegionCode`]: address?.regionCode ?? null,
      [`${prefix}CityCode`]: address?.cityCode ?? null, [`${prefix}PostalCode`]: address?.postalCode ?? null,
    };
  }

  private orderAddressValues(quote: CheckoutQuote): Record<string, string | null> {
    return {
      billingFirstName: quote.billingFirstName, billingLastName: quote.billingLastName, billingCompany: quote.billingCompany,
      billingAddressLine: quote.billingAddressLine, billingCountryCode: quote.billingCountryCode,
      billingRegionCode: quote.billingRegionCode, billingCityCode: quote.billingCityCode, billingPostalCode: quote.billingPostalCode,
      shippingFirstName: quote.shipToDifferentAddress ? quote.shippingFirstName : quote.billingFirstName,
      shippingLastName: quote.shipToDifferentAddress ? quote.shippingLastName : quote.billingLastName,
      shippingCompany: quote.shipToDifferentAddress ? quote.shippingCompany : quote.billingCompany,
      shippingAddressLine: quote.shipToDifferentAddress ? quote.shippingAddressLine : quote.billingAddressLine,
      shippingCountryCode: quote.shipToDifferentAddress ? quote.shippingCountryCode : quote.billingCountryCode,
      shippingRegionCode: quote.shipToDifferentAddress ? quote.shippingRegionCode : quote.billingRegionCode,
      shippingCityCode: quote.shipToDifferentAddress ? quote.shippingCityCode : quote.billingCityCode,
      shippingPostalCode: quote.shipToDifferentAddress ? quote.shippingPostalCode : quote.billingPostalCode,
    };
  }

  private getNumber(key: string): number { return this.config.getOrThrow<number>(`app.${key}`); }

  private validToken(token: string | undefined): token is string {
    if (!token || !/^[A-Za-z0-9_-]+$/.test(token)) return false;
    const bytes = this.getNumber('checkoutContextTokenBytes');
    const decoded = Buffer.from(token, 'base64url');
    return decoded.length === bytes && decoded.toString('base64url') === token;
  }

  private createContextToken(): string { return randomBytes(this.getNumber('checkoutContextTokenBytes')).toString('base64url'); }
  private hashToken(token: string): Buffer { return createHash('sha256').update(token, 'utf8').digest(); }
  private safeInteger(value: string | number): number {
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 0) throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);
    return parsed;
  }
  private safeMultiply(left: number, right: number): number {
    const value = left * right;
    if (!Number.isSafeInteger(value) || value < 0) throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);
    return value;
  }
  private safeAdd(left: number, right: number): number {
    const value = left + right;
    if (!Number.isSafeInteger(value) || value < 0) throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);
    return value;
  }
  private safeSum(values: number[]): number { return values.reduce((total, value) => this.safeAdd(total, value), 0); }
  private centsToDecimal(cents: number): string {
    if (!Number.isSafeInteger(cents) || cents < 0) throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);
    return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}00`;
  }
  private decimalToCents(value: string): number {
    const match = /^(\d+)\.(\d{4})$/.exec(value);
    if (!match || match[2].slice(2) !== '00') throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);
    const cents = Number(match[1]) * 100 + Number(match[2].slice(0, 2));
    if (!Number.isSafeInteger(cents) || cents < 0) throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);
    return cents;
  }
  private isDuplicateKey(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'code' in driverError && driverError.code === 'ER_DUP_ENTRY';
  }
  private rethrow(error: unknown, unavailableMessage: string): never {
    if (error instanceof CheckoutApiError) throw error;
    if (error instanceof QueryFailedError) {
      const statusCode = unavailableMessage === MESSAGES.cartUnavailable ? 'CART_UNAVAILABLE'
        : unavailableMessage === MESSAGES.catalogUnavailable ? 'CATALOG_UNAVAILABLE' : 'CHECKOUT_UNAVAILABLE';
      throw new CheckoutApiError(503, statusCode, unavailableMessage);
    }
    throw new CheckoutApiError(500, 'INTERNAL_ERROR', MESSAGES.internal);
  }

  private async resolveOptionalCustomerId(token: string | null): Promise<string | null> {
    try {
      const session = await this.auth.readSession(token);
      const user = session.data.user;
      if (typeof user !== 'object' || user === null || !('id' in user) || typeof user.id !== 'string') {
        throw new CheckoutApiError(503, 'CHECKOUT_UNAVAILABLE', MESSAGES.checkoutUnavailable);
      }
      return user.id;
    } catch (error) {
      if (error instanceof AuthError && error.getStatus() === 401) return null;
      if (error instanceof CheckoutApiError) throw error;
      throw new CheckoutApiError(503, 'CHECKOUT_UNAVAILABLE', MESSAGES.checkoutUnavailable);
    }
  }
}
