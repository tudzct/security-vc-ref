import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { AuthError } from '../auth/auth-error';
import { AuthService } from '../auth/auth.service';
import { CheckoutApiError } from './checkout-api-error';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { CheckoutOrderItem } from './entities/checkout-order-item.entity';
import { CheckoutQuote } from './entities/checkout-quote.entity';
import { OrderFulfillment } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEvent } from './entities/order-fulfillment-event.entity';
import { FULFILLMENT_STAGES, type FulfillmentStage } from './fulfillment-stage';

const NOT_FOUND = 'This order is not available.';
const UNAVAILABLE = 'Order details are temporarily unavailable. Please try again later.';
const INTERNAL = 'Unable to complete your request. Please try again later.';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class OrderDetailsService {
  constructor(private readonly auth: AuthService, private readonly dataSource: DataSource, private readonly config: ConfigService) {}

  async accountDetail(orderId: string, sessionToken: string | null): Promise<Record<string, unknown>> {
    if (!UUID.test(orderId)) throw this.validationError();
    const customerId = await this.requireCustomerId(sessionToken);
    return this.load(orderId, customerId, null);
  }

  async checkoutDetail(orderId: string, contextToken: string | undefined): Promise<Record<string, unknown>> {
    if (!UUID.test(orderId)) throw this.validationError();
    if (!this.validContextToken(contextToken)) throw new CheckoutApiError(404, 'ORDER_NOT_FOUND', NOT_FOUND);
    return this.load(orderId, null, contextToken);
  }

  private async load(orderId: string, customerId: string | null, contextToken: string | null): Promise<Record<string, unknown>> {
    try {
      return await this.dataSource.transaction('REPEATABLE READ', async (manager) => {
        const orders = manager.getRepository(CheckoutOrder);
        const order = await orders.findOne({ where: customerId === null ? { id: orderId } : { id: orderId, customerId } });
        if (!order) throw new CheckoutApiError(404, 'ORDER_NOT_FOUND', NOT_FOUND);
        if (contextToken !== null) {
          const quote = await manager.getRepository(CheckoutQuote).createQueryBuilder('quote')
            .select(['quote.id', 'quote.resultAvailableUntil'])
            .where('quote.id = :quoteId', { quoteId: order.quoteId })
            .andWhere('quote.checkoutContextHash = :contextHash', { contextHash: this.hashToken(contextToken) })
            .andWhere('quote.resultAvailableUntil > :now', { now: new Date() })
            .getOne();
          if (!quote) throw new CheckoutApiError(404, 'ORDER_NOT_FOUND', NOT_FOUND);
        }
        const [items, fulfillment, events] = await Promise.all([
          manager.getRepository(CheckoutOrderItem).find({ where: { orderId }, order: { displayOrder: 'ASC', id: 'ASC' } }),
          manager.getRepository(OrderFulfillment).findOne({ where: { orderId } }),
          manager.getRepository(OrderFulfillmentEvent).find({ where: { orderId }, order: { sequence: 'ASC', id: 'ASC' } }),
        ]);
        return this.project(order, items, fulfillment, events);
      });
    } catch (error) {
      if (error instanceof CheckoutApiError) throw error;
      if (error instanceof QueryFailedError) throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE);
      throw new CheckoutApiError(500, 'INTERNAL_ERROR', INTERNAL);
    }
  }

  private project(order: CheckoutOrder, items: CheckoutOrderItem[], fulfillment: OrderFulfillment | null, events: OrderFulfillmentEvent[]): Record<string, unknown> {
    const unavailable = (): never => { throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE); };
    if (order.status !== 'PLACED' || order.paymentMethod !== 'CASH_ON_DELIVERY' || order.paymentStatus !== 'UNPAID' || order.currency !== 'USD' ||
      !UUID.test(order.id) || !order.orderNumber || !(order.placedAt instanceof Date) || !Number.isFinite(order.placedAt.getTime()) || !items.length || !fulfillment || !events.length) return unavailable();
    const totals = {
      subtotal: this.decimalToCents(order.subtotalAmount),
      discount: this.decimalToCents(order.discountAmount),
      shipping: this.decimalToCents(order.shippingAmount),
      tax: this.decimalToCents(order.taxAmount),
      total: this.decimalToCents(order.totalAmount),
    };
    const receiptItems = items.map((item) => {
      if (!UUID.test(item.productId) || !UUID.test(item.variantId) || !item.productName || !Number.isSafeInteger(item.quantity) || item.quantity < 1) return unavailable();
      const options = item.optionsSnapshot;
      if (typeof options !== 'object' || options === null || Array.isArray(options) || Object.values(options).some((value) => value !== null && typeof value !== 'string')) return unavailable();
      const unitPrice = this.decimalToCents(item.unitPriceAmount);
      const lineTotal = this.decimalToCents(item.lineTotalAmount);
      if (!Number.isSafeInteger(unitPrice * item.quantity) || unitPrice * item.quantity !== lineTotal) return unavailable();
      return { productId: item.productId, variantId: item.variantId, name: item.productName, categoryName: null, options, imageUrl: item.imageUrl, quantity: item.quantity, unitPrice, lineTotal };
    });
    const subtotal = this.safeSum(receiptItems.map((item) => item.lineTotal));
    if (totals.subtotal !== subtotal || totals.discount > totals.subtotal || totals.total !== totals.subtotal - totals.discount + totals.shipping + totals.tax) return unavailable();
    const itemCount = this.safeSum(receiptItems.map((item) => item.quantity));
    const billingAddress = this.address(order.billingFirstName, order.billingLastName, order.billingCompany, order.billingAddressLine, order.billingCountryCode, order.billingRegionCode, order.billingCityCode, order.billingPostalCode);
    const shippingAddress = this.address(order.shippingFirstName, order.shippingLastName, order.shippingCompany, order.shippingAddressLine, order.shippingCountryCode, order.shippingRegionCode, order.shippingCityCode, order.shippingPostalCode);
    if (!order.contactEmail || !order.contactPhone || !billingAddress || !shippingAddress) return unavailable();
    const tracking = this.projectTracking(order, itemCount, fulfillment, events);
    return {
      id: order.id, orderNumber: order.orderNumber, orderStatus: 'PLACED', paymentMethod: order.paymentMethod, paymentStatus: order.paymentStatus,
      placedAt: order.placedAt.toISOString(), currency: order.currency, itemCount, items: receiptItems, totals, billingAddress, shippingAddress,
      contact: { email: order.contactEmail, phone: order.contactPhone }, orderNotes: order.orderNotes, tracking,
    };
  }

  private projectTracking(order: CheckoutOrder, itemCount: number, fulfillment: OrderFulfillment, events: OrderFulfillmentEvent[]): Record<string, unknown> {
    const unavailable = (): never => { throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE); };
    if (!FULFILLMENT_STAGES.includes(fulfillment.fulfillmentStatus) || fulfillment.deliveryTimeZone.length < 1) return unavailable();
    try { new Intl.DateTimeFormat('en-US', { timeZone: fulfillment.deliveryTimeZone }).format(order.placedAt); } catch { return unavailable(); }
    let expectedDeliveryDate: string | null = null;
    if (fulfillment.expectedDeliveryDate !== null) {
      expectedDeliveryDate = fulfillment.expectedDeliveryDate instanceof Date ? fulfillment.expectedDeliveryDate.toISOString().slice(0, 10) : fulfillment.expectedDeliveryDate;
      const parsed = new Date(`${expectedDeliveryDate}T00:00:00.000Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expectedDeliveryDate) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== expectedDeliveryDate) return unavailable();
    }
    const ranks = new Map<FulfillmentStage, number>(FULFILLMENT_STAGES.map((stage, index) => [stage, index]));
    let previousRank = -1;
    let previousTime = Number.NEGATIVE_INFINITY;
    let deliveredAt: number | null = null;
    for (let index = 0; index < events.length; index += 1) {
      const event = events[index];
      const rank = ranks.get(event.stage);
      const time = event.occurredAt instanceof Date ? event.occurredAt.getTime() : Number.NaN;
      if (!UUID.test(event.id) || !Number.isSafeInteger(event.sequence) || event.sequence !== index + 1 || rank === undefined || rank < previousRank || rank > previousRank + 1 ||
        !Number.isFinite(time) || time < previousTime || !event.message || Array.from(event.message).length > 500 || (index === 0 && (event.stage !== 'ORDER_PLACED' || time !== order.placedAt.getTime()))) return unavailable();
      if (event.stage === 'DELIVERED' && deliveredAt === null) deliveredAt = time;
      previousRank = rank; previousTime = time;
    }
    if (events[events.length - 1].stage !== fulfillment.fulfillmentStatus) return unavailable();
    if (fulfillment.fulfillmentStatus === 'DELIVERED') {
      if (!(fulfillment.deliveredAt instanceof Date) || !Number.isFinite(fulfillment.deliveredAt.getTime()) || deliveredAt !== fulfillment.deliveredAt.getTime()) return unavailable();
    } else if (fulfillment.deliveredAt !== null || deliveredAt !== null) return unavailable();
    return {
      fulfillmentStatus: fulfillment.fulfillmentStatus, expectedDeliveryDate, deliveryTimeZone: fulfillment.deliveryTimeZone,
      deliveredAt: fulfillment.deliveredAt?.toISOString() ?? null,
      events: events.map((event) => ({ id: event.id, sequence: event.sequence, stage: event.stage, occurredAt: event.occurredAt.toISOString(), message: event.message })),
    };
  }

  private address(firstName: string, lastName: string, company: string | null, addressLine: string, countryCode: string, regionCode: string, cityCode: string, postalCode: string): Record<string, unknown> | null {
    if (![firstName, lastName, addressLine, countryCode, regionCode, cityCode, postalCode].every((value) => typeof value === 'string' && value.length > 0)) return null;
    return { firstName, lastName, company, addressLine, countryCode, regionCode, cityCode, postalCode };
  }

  private async requireCustomerId(token: string | null): Promise<string> {
    try {
      const session = await this.auth.readSession(token);
      const user = session.data.user;
      if (typeof user !== 'object' || user === null || !('id' in user) || typeof user.id !== 'string') throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE);
      return user.id;
    } catch (error) {
      if (error instanceof CheckoutApiError) throw error;
      if (error instanceof AuthError && error.getStatus() === 401) throw new CheckoutApiError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
      throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE);
    }
  }

  private validContextToken(token: string | undefined): token is string {
    if (!token || !/^[A-Za-z0-9_-]+$/.test(token)) return false;
    const bytes = this.config.getOrThrow<number>('app.checkoutContextTokenBytes');
    const decoded = Buffer.from(token, 'base64url');
    return decoded.length === bytes && decoded.toString('base64url') === token;
  }

  private hashToken(token: string): Buffer { return createHash('sha256').update(token, 'utf8').digest(); }
  private decimalToCents(value: string): number {
    const match = /^(\d+)\.(\d{4})$/.exec(value);
    if (!match || match[2].slice(2) !== '00') throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE);
    const cents = Number(match[1]) * 100 + Number(match[2].slice(0, 2));
    if (!Number.isSafeInteger(cents) || cents < 0) throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE);
    return cents;
  }
  private safeSum(values: number[]): number {
    return values.reduce((total, value) => {
      const result = total + value;
      if (!Number.isSafeInteger(result) || result < 0) throw new CheckoutApiError(503, 'ORDER_DETAILS_UNAVAILABLE', UNAVAILABLE);
      return result;
    }, 0);
  }
  private validationError(): CheckoutApiError { return new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.'); }
}
