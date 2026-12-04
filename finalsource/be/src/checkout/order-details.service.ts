import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { AuthError } from '../auth/auth-error';
import { AuthService } from '../auth/auth.service';
import { CheckoutApiError } from './checkout-api-error';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { CheckoutOrderItem } from './entities/checkout-order-item.entity';
import { CheckoutQuote } from './entities/checkout-quote.entity';
import { OrderFulfillment } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEvent } from './entities/order-fulfillment-event.entity';
import { OrderReview } from './entities/order-review.entity';
import { FULFILLMENT_STAGES, type FulfillmentStage } from './fulfillment-stage';

const NOT_FOUND = 'This order is not available.';
const UNAVAILABLE = 'Order details are temporarily unavailable. Please try again later.';
const INTERNAL = 'Unable to complete your request. Please try again later.';
const REVIEW_UNAVAILABLE = 'Order reviews are temporarily unavailable. Please try again later.';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class OrderDetailsService {
  private readonly reviewLogger = new Logger(OrderDetailsService.name);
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

  async getAccountReview(orderId: string, sessionToken: string | null): Promise<Record<string, unknown>> {
    if (!UUID.test(orderId)) throw this.validationError();
    const customerId = await this.requireReviewCustomerId(sessionToken);
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const order = await manager.getRepository(CheckoutOrder).findOne({ where: { id: orderId, customerId } });
        if (!order) { this.logReviewEvent('read', 'not_available'); throw new CheckoutApiError(404, 'ORDER_NOT_FOUND', NOT_FOUND); }
        const [fulfillment, review] = await Promise.all([
          manager.getRepository(OrderFulfillment).findOne({ where: { orderId } }),
          manager.getRepository(OrderReview).findOne({ where: { orderId } }),
        ]);
        if (review) return { canSubmit: false, reason: 'ALREADY_REVIEWED', review: this.projectReview(review) };
        const delivered = fulfillment?.fulfillmentStatus === 'DELIVERED' && fulfillment.deliveredAt instanceof Date && Number.isFinite(fulfillment.deliveredAt.getTime());
        if (!delivered) this.logReviewEvent('read', 'not_delivered');
        return { canSubmit: delivered, reason: delivered ? null : 'NOT_DELIVERED', review: null };
      });
    } catch (error) {
      this.mapReviewError(error);
    }
  }

  async submitAccountReview(orderId: string, sessionToken: string | null, body: unknown): Promise<{ review: Record<string, unknown>; created: boolean }> {
    if (!UUID.test(orderId)) throw this.validationError();
    const customerId = await this.requireReviewCustomerId(sessionToken);
    const input = this.parseReviewInput(body);
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const order = await manager.getRepository(CheckoutOrder).createQueryBuilder('order')
          .setLock('pessimistic_write').where('order.id = :orderId', { orderId }).andWhere('order.customerId = :customerId', { customerId }).getOne();
        if (!order) { this.logReviewEvent('submit', 'not_available'); throw new CheckoutApiError(404, 'ORDER_NOT_FOUND', NOT_FOUND); }
        const reviews = manager.getRepository(OrderReview);
        const existing = await reviews.findOne({ where: { orderId } });
        if (existing) {
          if (existing.rating === input.rating && existing.feedback === input.feedback) {
            this.logReviewEvent('submit', 'idempotent_repeat');
            return { review: this.projectReview(existing), created: false };
          }
          this.logReviewEvent('submit', 'already_reviewed_conflict');
          throw new CheckoutApiError(409, 'REVIEW_ALREADY_EXISTS', 'This order already has a review.');
        }
        const fulfillment = await manager.getRepository(OrderFulfillment).findOne({ where: { orderId } });
        if (fulfillment?.fulfillmentStatus !== 'DELIVERED' || !(fulfillment.deliveredAt instanceof Date) || !Number.isFinite(fulfillment.deliveredAt.getTime())) {
          this.logReviewEvent('submit', 'not_delivered');
          throw new CheckoutApiError(409, 'ORDER_NOT_DELIVERED', 'You can review this order after delivery.');
        }
        const review = await reviews.save(reviews.create({ id: randomUUID(), orderId, rating: input.rating, feedback: input.feedback }));
        this.logReviewEvent('submit', 'created');
        return { review: this.projectReview(review), created: true };
      });
    } catch (error) {
      this.mapReviewError(error);
    }
  }

  private async requireReviewCustomerId(sessionToken: string | null): Promise<string> {
    try { return await this.requireCustomerId(sessionToken); }
    catch (error) {
      if (error instanceof CheckoutApiError && error.getStatus() === 401) this.logReviewEvent('request', 'unauthenticated');
      throw error;
    }
  }

  private logReviewEvent(operation: string, outcome: string): void {
    this.reviewLogger.log(JSON.stringify({ event: 'account_order_review', operation, outcome }));
  }

  private parseReviewInput(body: unknown): { rating: number; feedback: string } {
    const invalid = (): never => { throw new CheckoutApiError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', { rating: ['Enter a whole number from 1 to 5.'], feedback: ['Enter feedback with 1 to 2000 characters.'] }); };
    if (typeof body !== 'object' || body === null || Array.isArray(body)) return invalid();
    const record = body as Record<string, unknown>;
    if (Object.keys(record).length !== 2 || !Object.hasOwn(record, 'rating') || !Object.hasOwn(record, 'feedback') || !Number.isInteger(record.rating) || (record.rating as number) < 1 || (record.rating as number) > 5 || typeof record.feedback !== 'string') return invalid();
    const feedback = record.feedback.trim();
    const length = Array.from(feedback).length;
    if (length < 1 || length > 2000) return invalid();
    return { rating: record.rating as number, feedback };
  }

  private projectReview(review: OrderReview): Record<string, unknown> {
    if (!UUID.test(review.id) || !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5 || typeof review.feedback !== 'string' ||
      Array.from(review.feedback).length < 1 || Array.from(review.feedback).length > 2000 || !(review.createdAt instanceof Date) || !Number.isFinite(review.createdAt.getTime())) {
      throw new CheckoutApiError(503, 'REVIEW_UNAVAILABLE', REVIEW_UNAVAILABLE);
    }
    return { id: review.id, rating: review.rating, feedback: review.feedback, createdAt: review.createdAt.toISOString() };
  }

  private mapReviewError(error: unknown): never {
    if (error instanceof CheckoutApiError) throw error;
    if (error instanceof QueryFailedError) throw new CheckoutApiError(503, 'REVIEW_UNAVAILABLE', REVIEW_UNAVAILABLE);
    throw new CheckoutApiError(500, 'INTERNAL_ERROR', INTERNAL);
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
