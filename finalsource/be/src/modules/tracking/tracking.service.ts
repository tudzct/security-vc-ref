import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { timingSafeEqual } from 'node:crypto';
import { DataSource } from 'typeorm';
import { CheckoutQuoteEntity } from '../checkout/entities/checkout-quote.entity';
import { OrderItemEntity } from '../checkout/entities/order-item.entity';
import { OrderEntity } from '../checkout/entities/order.entity';
import { TrackOrderDto } from './dto/track-order.dto';
import { OrderFulfillmentEventEntity, type FulfillmentStage } from './entities/order-fulfillment-event.entity';
import { trackingError, TrackingHttpException } from './tracking-error';

const stages: readonly FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const controlCharacterPattern = /[\u0000-\u001F\u007F-\u009F]/u;

interface TrackingRow {
  order: OrderEntity;
  quote: CheckoutQuoteEntity;
}

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async lookup(input: TrackOrderDto, browserContextHash: string) {
    if (controlCharacterPattern.test(input.orderNumber)) {
      throw trackingError.validation({ orderNumber: ['Order ID must not contain control characters.'] });
    }
    try {
      const row = await this.findAuthorizedOrder(input.orderNumber, browserContextHash);
      if (!row || !this.equalNormalizedEmail(row.quote.contact?.email, input.billingEmail)) {
        this.logger.warn({ event: 'order_tracking_lookup_denied', reason: 'no_accessible_match' });
        throw trackingError.notFound();
      }
      const [items, events] = await Promise.all([
        this.db.manager.find(OrderItemEntity, { where: { orderId: row.order.id }, select: { quantity: true } }),
        this.db.manager.find(OrderFulfillmentEventEntity, { where: { orderId: row.order.id }, order: { sequence: 'ASC' } }),
      ]);
      const itemCount = items.reduce((total, item) => total + item.quantity, 0);
      this.assertSnapshot(row.order, events, itemCount);
      this.logger.log({ event: 'order_tracking_lookup_succeeded' });
      return { message: 'Order tracking retrieved.', data: { tracking: this.toPayload(row.order, events, itemCount) } };
    } catch (error: unknown) {
      if (error instanceof TrackingHttpException) throw error;
      this.logger.error({ event: 'order_tracking_lookup_failed', reason: 'service_or_data_failure' });
      throw trackingError.unavailable();
    }
  }

  private async findAuthorizedOrder(orderNumber: string, browserContextHash: string): Promise<TrackingRow | null> {
    const row = await this.db.getRepository(OrderEntity).createQueryBuilder('order')
      .innerJoinAndMapOne('order.quote', CheckoutQuoteEntity, 'quote', 'quote.id = order.quoteId')
      .addSelect(['quote.contact', 'quote.browserContextHash'])
      .where('BINARY order.orderNumber = BINARY :orderNumber', { orderNumber })
      .andWhere('quote.browserContextHash = :browserContextHash', { browserContextHash })
      .andWhere('quote.retainUntil > :now', { now: new Date() })
      .getOne() as (OrderEntity & { quote?: CheckoutQuoteEntity }) | null;
    return row?.quote ? { order: row, quote: row.quote } : null;
  }

  private equalNormalizedEmail(saved: unknown, supplied: string): boolean {
    if (typeof saved !== 'string') return false;
    const a = Buffer.from(saved.trim().toLowerCase(), 'utf8');
    const b = Buffer.from(supplied, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  private assertSnapshot(order: OrderEntity, events: OrderFulfillmentEventEntity[], itemCount: number): void {
    if (!Number.isSafeInteger(itemCount) || itemCount <= 0 || !Number.isSafeInteger(Number(order.totalCents)) || Number(order.totalCents) < 0) throw trackingError.unavailable();
    if (!stages.includes(order.fulfillmentStatus) || events.length === 0) throw trackingError.unavailable();
    let previousTime = -1;
    let previousStage = 0;
    let firstDeliveredAt: number | null = null;
    for (let index = 0; index < events.length; index += 1) {
      const event = events[index];
      const stage = stages.indexOf(event.stage);
      const occurredAt = event.occurredAt.getTime();
      if (event.sequence !== index + 1 || stage < 0 || stage < previousStage || stage > previousStage + 1 || !Number.isFinite(occurredAt) || occurredAt < previousTime || Array.from(event.message).length < 1 || Array.from(event.message).length > 500) throw trackingError.unavailable();
      if (event.stage === 'DELIVERED' && firstDeliveredAt === null) firstDeliveredAt = occurredAt;
      previousStage = stage;
      previousTime = occurredAt;
    }
    if (events[0].stage !== 'ORDER_PLACED' || events[0].occurredAt.getTime() !== order.placedAt.getTime() || events.at(-1)?.stage !== order.fulfillmentStatus) throw trackingError.unavailable();
    if (order.expectedDeliveryDate !== null && (!datePattern.test(order.expectedDeliveryDate) || Number.isNaN(Date.parse(`${order.expectedDeliveryDate}T00:00:00Z`)))) throw trackingError.unavailable();
    if (order.deliveryTimeZone !== 'America/Los_Angeles') throw trackingError.unavailable();
    const deliveredAt = order.deliveredAt?.getTime() ?? null;
    if (order.fulfillmentStatus === 'DELIVERED' ? deliveredAt === null || deliveredAt !== firstDeliveredAt : deliveredAt !== null || firstDeliveredAt !== null) throw trackingError.unavailable();
  }

  private toPayload(order: OrderEntity, events: OrderFulfillmentEventEntity[], itemCount: number) {
    return {
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      placedAt: order.placedAt.toISOString(),
      itemCount,
      currency: order.currency,
      total: Number(order.totalCents),
      fulfillmentStatus: order.fulfillmentStatus,
      expectedDeliveryDate: order.expectedDeliveryDate,
      deliveryTimeZone: order.deliveryTimeZone,
      deliveredAt: order.deliveredAt?.toISOString() ?? null,
      events: [...events].reverse().map((event) => ({ id: event.id, sequence: event.sequence, stage: event.stage, occurredAt: event.occurredAt.toISOString(), message: event.message })),
    };
  }
}
