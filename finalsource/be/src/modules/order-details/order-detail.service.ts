import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { AuthHttpException } from '../auth/auth-error';
import { SessionAuthService } from '../auth/session-auth.service';
import { CheckoutQuoteEntity } from '../checkout/entities/checkout-quote.entity';
import { OrderItemEntity } from '../checkout/entities/order-item.entity';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderFulfillmentEventEntity, type FulfillmentStage } from '../tracking/entities/order-fulfillment-event.entity';
import { orderDetailError, OrderDetailHttpException } from './order-detail-error';

const stages: readonly FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];
const addressKeys = ['firstName', 'lastName', 'company', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode'] as const;
type Access = { readonly kind: 'account'; readonly accountId: string } | { readonly kind: 'browser'; readonly browserHash: string };

@Injectable()
export class OrderDetailService {
  private readonly logger = new Logger(OrderDetailService.name);
  constructor(@InjectDataSource() private readonly db: DataSource, private readonly sessions: SessionAuthService) {}

  async forAccount(orderId: string, sessionToken: string | null) {
    try {
      const accountId = await this.sessions.resolveCustomerId(sessionToken);
      return this.read(orderId, { kind: 'account', accountId });
    } catch (error: unknown) {
      if (error instanceof AuthHttpException && error.getStatus() === 401) throw orderDetailError.unauthenticated();
      throw error;
    }
  }

  async forBrowser(orderId: string, browserHash: string | null) {
    if (!browserHash) {
      this.logger.warn({ event: 'order_detail_access_rejected', access: 'browser', reason: 'missing_or_invalid_context' });
      throw orderDetailError.notFound();
    }
    return this.read(orderId, { kind: 'browser', browserHash });
  }

  private async read(orderId: string, access: Access) {
    try {
      const order = await this.db.transaction('REPEATABLE READ', async (manager) => {
        const authorized = await this.findAuthorized(manager, orderId, access);
        if (!authorized) throw orderDetailError.notFound();
        const [items, events] = await Promise.all([
          manager.find(OrderItemEntity, { where: { orderId }, order: { position: 'ASC' } }),
          manager.find(OrderFulfillmentEventEntity, { where: { orderId }, order: { sequence: 'ASC' } }),
        ]);
        return this.project(authorized, items, events);
      });
      this.logger.log({ event: 'order_detail_read_succeeded', access: access.kind });
      return { message: 'Order details retrieved.', data: { order } };
    } catch (error: unknown) {
      if (error instanceof AuthHttpException) throw error;
      if (error instanceof OrderDetailHttpException) {
        if (error.getStatus() === 404) this.logger.warn({ event: 'order_detail_access_rejected', access: access.kind, reason: 'no_accessible_match' });
        throw error;
      }
      if (error instanceof QueryFailedError) {
        this.logger.error({ event: 'order_detail_read_failed', access: access.kind, reason: 'database_query_failed' });
        throw orderDetailError.unavailable();
      }
      this.logger.error({ event: 'order_detail_read_failed', access: access.kind, reason: 'unexpected_exception' });
      throw orderDetailError.internal();
    }
  }

  private findAuthorized(manager: EntityManager, orderId: string, access: Access): Promise<OrderEntity | null> {
    const query = manager.getRepository(OrderEntity).createQueryBuilder('order').where('order.id = :orderId', { orderId });
    if (access.kind === 'account') return query.andWhere('order.accountId = :accountId', { accountId: access.accountId }).getOne();
    return query.innerJoin(CheckoutQuoteEntity, 'quote', 'quote.id = order.quoteId')
      .andWhere('quote.browserContextHash = :browserHash', { browserHash: access.browserHash })
      .andWhere('quote.retainUntil > :now', { now: new Date() })
      .getOne();
  }

  private project(order: OrderEntity, items: OrderItemEntity[], events: OrderFulfillmentEventEntity[]) {
    if (order.status !== 'PLACED' || order.paymentMethod !== 'CASH_ON_DELIVERY' || order.paymentStatus !== 'UNPAID' || order.currency !== 'USD') throw orderDetailError.unavailable();
    if (order.deliveryTimeZone !== 'America/Los_Angeles' || items.length === 0 || events.length === 0) throw orderDetailError.unavailable();
    const billingAddress = this.address(order.billingAddress);
    const shippingAddress = this.address(order.deliveryAddress);
    const contact = this.contact(order.contact);
    let subtotal = 0;
    let itemCount = 0;
    const projectedItems = items.map((item) => {
      const quantity = item.quantity;
      const unitPrice = this.money(item.unitPriceCents);
      const lineTotal = this.money(item.lineTotalCents);
      if (!Number.isSafeInteger(quantity) || quantity < 1 || lineTotal !== quantity * unitPrice) throw orderDetailError.unavailable();
      if (!this.nonEmpty(item.productId, 36) || !this.nonEmpty(item.variantId, 36) || !this.nonEmpty(item.name, 255) || !this.options(item.options)) throw orderDetailError.unavailable();
      if (item.categoryName !== null && !this.nonEmpty(item.categoryName, 255)) throw orderDetailError.unavailable();
      if (item.imageUrl !== null && !this.nonEmpty(item.imageUrl, 512)) throw orderDetailError.unavailable();
      subtotal += lineTotal;
      itemCount += quantity;
      if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(itemCount)) throw orderDetailError.unavailable();
      return { productId: item.productId, variantId: item.variantId, name: item.name, categoryName: item.categoryName, options: item.options, imageUrl: item.imageUrl, quantity, unitPrice, lineTotal };
    });
    const savedSubtotal = this.money(order.subtotalCents);
    const discount = this.money(order.discountCents);
    const shipping = this.money(order.shippingCents);
    const tax = this.money(order.taxCents);
    const total = this.money(order.totalCents);
    if (subtotal !== savedSubtotal || discount > savedSubtotal || total !== savedSubtotal - discount + shipping + tax) throw orderDetailError.unavailable();
    this.assertTracking(order, events);
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      orderStatus: 'PLACED' as const,
      paymentMethod: 'CASH_ON_DELIVERY' as const,
      paymentStatus: 'UNPAID' as const,
      placedAt: this.iso(order.placedAt),
      currency: 'USD' as const,
      itemCount,
      items: projectedItems,
      totals: { subtotal: savedSubtotal, discount, shipping, tax, total },
      billingAddress,
      shippingAddress,
      contact,
      orderNotes: order.orderNotes,
      tracking: {
        fulfillmentStatus: order.fulfillmentStatus,
        expectedDeliveryDate: order.expectedDeliveryDate,
        deliveryTimeZone: 'America/Los_Angeles' as const,
        deliveredAt: order.deliveredAt ? this.iso(order.deliveredAt) : null,
        events: events.map((event) => ({ id: event.id, sequence: event.sequence, stage: event.stage, occurredAt: this.iso(event.occurredAt), message: event.message })),
      },
    };
  }

  private assertTracking(order: OrderEntity, events: OrderFulfillmentEventEntity[]): void {
    let previousStage = 0;
    let previousTime = -1;
    let deliveredAt: number | null = null;
    for (let index = 0; index < events.length; index += 1) {
      const event = events[index];
      const stage = stages.indexOf(event.stage);
      const time = event.occurredAt.getTime();
      if (event.sequence !== index + 1 || stage < previousStage || stage > previousStage + 1 || !Number.isFinite(time) || time < previousTime || !this.nonEmpty(event.message, 500)) throw orderDetailError.unavailable();
      if (event.stage === 'DELIVERED' && deliveredAt === null) deliveredAt = time;
      previousStage = stage;
      previousTime = time;
    }
    if (events[0].stage !== 'ORDER_PLACED' || events[0].occurredAt.getTime() !== order.placedAt.getTime() || events.at(-1)?.stage !== order.fulfillmentStatus) throw orderDetailError.unavailable();
    const savedDeliveredAt = order.deliveredAt?.getTime() ?? null;
    if (order.fulfillmentStatus === 'DELIVERED' ? deliveredAt === null || savedDeliveredAt !== deliveredAt : deliveredAt !== null || savedDeliveredAt !== null) throw orderDetailError.unavailable();
    if (order.expectedDeliveryDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(order.expectedDeliveryDate)) throw orderDetailError.unavailable();
  }

  private address(value: unknown): Record<(typeof addressKeys)[number], string | null> {
    if (!this.record(value) || Object.keys(value).length !== addressKeys.length) throw orderDetailError.unavailable();
    const result = {} as Record<(typeof addressKeys)[number], string | null>;
    for (const key of addressKeys) {
      const field = value[key];
      if (key === 'company' ? field !== null && !this.nonEmpty(field, 100) : !this.nonEmpty(field, 200)) throw orderDetailError.unavailable();
      result[key] = field as string | null;
    }
    return result;
  }

  private contact(value: unknown): { email: string; phone: string } {
    if (!this.record(value) || Object.keys(value).length !== 2 || !this.nonEmpty(value.email, 254) || !this.nonEmpty(value.phone, 16)) throw orderDetailError.unavailable();
    return { email: value.email, phone: value.phone };
  }

  private options(value: unknown): value is Record<string, string | null> {
    return this.record(value) && Object.keys(value).length <= 20 && Object.values(value).every((field) => field === null || this.nonEmpty(field, 100));
  }

  private money(value: string): number {
    const result = Number(value);
    if (!Number.isSafeInteger(result) || result < 0) throw orderDetailError.unavailable();
    return result;
  }

  private iso(value: Date): string {
    if (!(value instanceof Date) || !Number.isFinite(value.getTime())) throw orderDetailError.unavailable();
    return value.toISOString();
  }

  private record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
  private nonEmpty(value: unknown, maximum: number): value is string { return typeof value === 'string' && value.length > 0 && Array.from(value).length <= maximum; }
}
