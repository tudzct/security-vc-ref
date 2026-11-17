import { createHash, createHmac } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { CheckoutError } from './checkout-error';
import { OrderEntity } from './entities/order.entity';
import { OrderFulfillmentEntity, fulfillmentStages } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEventEntity } from './entities/order-fulfillment-event.entity';

const browserTokenPattern = /^[A-Za-z0-9_-]{43}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class OrderDetailsService {
  private readonly sessionSecret: string;

  constructor(private readonly dataSource: DataSource, config: ConfigService) {
    this.sessionSecret = config.getOrThrow<string>('app.sessionHmacSecret');
  }

  async forAccount(sessionCredential: string | undefined, orderId: string) {
    try {
      return await this.dataSource.transaction('REPEATABLE READ', async (manager) => {
        const customerId = await this.authenticatedCustomerId(manager, sessionCredential);
        const order = await this.loadOrder(manager, orderId, customerId, null);
        return this.response(manager, order);
      });
    } catch (error: unknown) { throw this.map(error); }
  }

  async forBrowser(browserToken: string | null, orderId: string) {
    try {
      return await this.dataSource.transaction('REPEATABLE READ', async (manager) => {
        if (!browserToken || !browserTokenPattern.test(browserToken)) throw this.notFound();
        const order = await this.loadOrder(manager, orderId, null, createHash('sha256').update(browserToken).digest());
        return this.response(manager, order);
      });
    } catch (error: unknown) { throw this.map(error); }
  }

  private async authenticatedCustomerId(manager: EntityManager, credential: string | undefined): Promise<string> {
    if (!credential) throw this.unauthenticated();
    const session = await manager.getRepository(BrowserSessionEntity).createQueryBuilder('session')
      .innerJoinAndSelect('session.customer', 'customer')
      .where('session.tokenDigest = :digest', { digest: createHmac('sha256', this.sessionSecret).update(credential).digest() })
      .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
      .getOne();
    const customer: CustomerEntity | undefined = session?.customer;
    if (!session || !customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw this.unauthenticated();
    return session.customerId;
  }

  private async loadOrder(manager: EntityManager, orderId: string, customerId: string | null, browserDigest: Buffer | null): Promise<OrderEntity> {
    const query = manager.getRepository(OrderEntity).createQueryBuilder('order')
      .innerJoin('order.quote', 'quote')
      .leftJoinAndSelect('order.items', 'item')
      .where('order.id = :orderId', { orderId })
      .orderBy('item.position', 'ASC');
    if (customerId) query.andWhere('order.customerId = :customerId', { customerId });
    if (browserDigest) query.andWhere('quote.ownerTokenDigest = :browserDigest', { browserDigest }).andWhere('quote.retainUntil > CURRENT_TIMESTAMP(3)');
    const order = await query.getOne();
    if (!order) throw this.notFound();
    return order;
  }

  private async response(manager: EntityManager, order: OrderEntity) {
    const [fulfillment, events] = await Promise.all([
      manager.getRepository(OrderFulfillmentEntity).findOne({ where: { orderId: order.id } }),
      manager.getRepository(OrderFulfillmentEventEntity).find({ where: { orderId: order.id }, order: { sequence: 'ASC' } }),
    ]);
    if (!fulfillment || !fulfillmentStages.includes(fulfillment.status) || fulfillment.deliveryTimeZone !== 'America/Los_Angeles' || events.length === 0) throw this.unavailable();
    const eventIds = new Set<string>();
    const sequences = new Set<number>();
    const trackingEvents = events.map((event, index) => {
      const stageIndex = fulfillmentStages.indexOf(event.stage);
      const previous = events[index - 1];
      const previousStageIndex = previous ? fulfillmentStages.indexOf(previous.stage) : 0;
      if (!uuidPattern.test(event.id) || eventIds.has(event.id) || sequences.has(event.sequence) || event.sequence !== index + 1 || stageIndex < 0
        || event.message.trim().length === 0 || (index === 0 && (event.stage !== 'ORDER_PLACED' || event.occurredAt.getTime() !== order.placedAt.getTime()))) throw this.unavailable();
      if (previous && (stageIndex < previousStageIndex || stageIndex > previousStageIndex + 1 || event.occurredAt < previous.occurredAt)) throw this.unavailable();
      eventIds.add(event.id);
      sequences.add(event.sequence);
      return { id: event.id, sequence: event.sequence, stage: event.stage, occurredAt: event.occurredAt.toISOString(), message: event.message };
    });
    if (events.at(-1)?.stage !== fulfillment.status || (fulfillment.expectedDeliveryDate !== null && !isCalendarDate(fulfillment.expectedDeliveryDate))) throw this.unavailable();
    if (fulfillment.status === 'DELIVERED' ? fulfillment.deliveredAt?.getTime() !== events.find((event) => event.stage === 'DELIVERED')?.occurredAt.getTime() : fulfillment.deliveredAt !== null) throw this.unavailable();

    if (!uuidPattern.test(order.id) || order.status !== 'PLACED' || order.paymentMethod !== 'CASH_ON_DELIVERY'
      || order.paymentStatus !== 'UNPAID' || order.currency !== 'USD' || !validAddress(order.billingAddress)
      || !validAddress(order.shippingAddress) || order.contactEmail.trim().length === 0 || order.contactPhone.trim().length === 0) throw this.unavailable();
    const items = order.items.map((item) => {
      if (!uuidPattern.test(item.productId) || !uuidPattern.test(item.variantId) || item.name.trim().length === 0
        || (item.categoryName !== null && item.categoryName.trim().length === 0) || !validOptions(item.options)
        || (item.imageUrl !== null && item.imageUrl.trim().length === 0) || !Number.isInteger(item.quantity) || item.quantity < 1) throw this.unavailable();
      return {
      productId: item.productId, variantId: item.variantId, name: item.name, categoryName: item.categoryName,
      options: item.options, imageUrl: item.imageUrl, quantity: item.quantity,
      unitPrice: this.cents(item.unitPriceAmount), lineTotal: this.cents(item.lineTotalAmount),
      };
    });
    const subtotal = this.cents(order.subtotalAmount);
    const discount = this.cents(order.discountAmount);
    const shipping = this.cents(order.shippingAmount);
    const tax = this.cents(order.taxAmount);
    const total = this.cents(order.totalAmount);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    if (items.length === 0 || items.some((item) => item.lineTotal !== item.unitPrice * item.quantity)
      || subtotal !== items.reduce((sum, item) => sum + item.lineTotal, 0)
      || total !== subtotal - discount + shipping + tax || !Number.isSafeInteger(itemCount)) throw this.unavailable();
    return { message: 'Order details retrieved.', data: { order: {
      id: order.id, orderNumber: order.orderNumber, orderStatus: order.status, paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus, placedAt: order.placedAt.toISOString(), currency: order.currency, itemCount, items,
      totals: { subtotal, discount, shipping, tax, total }, billingAddress: order.billingAddress,
      shippingAddress: order.shippingAddress, contact: { email: order.contactEmail, phone: order.contactPhone },
      orderNotes: order.orderNotes, tracking: { fulfillmentStatus: fulfillment.status,
        expectedDeliveryDate: fulfillment.expectedDeliveryDate, deliveryTimeZone: fulfillment.deliveryTimeZone,
        deliveredAt: fulfillment.deliveredAt?.toISOString() ?? null, events: trackingEvents },
    } } };
  }

  private cents(value: string): number {
    const match = /^(\d+)(?:\.(\d{1,4}))?$/.exec(value);
    if (!match) throw this.unavailable();
    const fraction = (match[2] ?? '').padEnd(4, '0');
    if (fraction.slice(2) !== '00') throw this.unavailable();
    const result = Number(BigInt(match[1]) * 100n + BigInt(fraction.slice(0, 2)));
    if (!Number.isSafeInteger(result)) throw this.unavailable();
    return result;
  }

  private map(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) return this.unavailable();
    return new CheckoutError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }
  private unauthenticated() { return new CheckoutError(HttpStatus.UNAUTHORIZED, 'UNAUTHENTICATED', 'You must sign in to continue.'); }
  private notFound() { return new CheckoutError(HttpStatus.NOT_FOUND, 'ORDER_NOT_FOUND', 'This order is not available.'); }
  private unavailable() { return new CheckoutError(HttpStatus.SERVICE_UNAVAILABLE, 'ORDER_DETAILS_UNAVAILABLE', 'Order details are temporarily unavailable. Please try again later.'); }
}

function validAddress(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const address = value as Record<string, unknown>;
  return ['firstName', 'lastName', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode']
    .every((key) => typeof address[key] === 'string' && String(address[key]).trim().length > 0)
    && (address.company === null || typeof address.company === 'string');
}

function validOptions(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const options = value as Record<string, unknown>;
  return ['color', 'size', 'memory', 'storage'].every((key) => options[key] === null || typeof options[key] === 'string');
}

function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]); const month = Number(match[2]); const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}
