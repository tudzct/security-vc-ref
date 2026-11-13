import { createHash } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import type { TrackOrderDto } from './dto/track-order.dto';
import { OrderFulfillmentEventEntity } from './entities/order-fulfillment-event.entity';
import { OrderFulfillmentEntity, fulfillmentStages, type FulfillmentStage } from './entities/order-fulfillment.entity';
import { OrderEntity } from './entities/order.entity';
import { TrackingError } from './tracking-error';

const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const localDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface TrackingEventPayload {
  id: string;
  sequence: number;
  stage: FulfillmentStage;
  occurredAt: string;
  message: string;
}

@Injectable()
export class TrackingService {
  constructor(
    @InjectRepository(OrderEntity) private readonly orders: Repository<OrderEntity>,
    @InjectRepository(OrderFulfillmentEntity) private readonly fulfillments: Repository<OrderFulfillmentEntity>,
    @InjectRepository(OrderFulfillmentEventEntity) private readonly events: Repository<OrderFulfillmentEventEntity>,
  ) {}

  async track(browserToken: string | null, input: TrackOrderDto) {
    if (!browserToken || !tokenPattern.test(browserToken)) throw orderNotFound();
    try {
      const order = await this.orders.createQueryBuilder('order')
        .innerJoin('order.quote', 'quote')
        .leftJoinAndSelect('order.items', 'item')
        .where('BINARY order.orderNumber = BINARY :orderNumber', { orderNumber: input.orderNumber })
        .andWhere('LOWER(order.contactEmail) = :billingEmail', { billingEmail: input.billingEmail })
        .andWhere('quote.ownerTokenDigest = :ownerTokenDigest', { ownerTokenDigest: digestToken(browserToken) })
        .orderBy('item.position', 'ASC')
        .getOne();
      if (!order) throw orderNotFound();

      const [fulfillment, events] = await Promise.all([
        this.fulfillments.findOne({ where: { orderId: order.id } }),
        this.events.find({ where: { orderId: order.id }, order: { sequence: 'ASC' } }),
      ]);
      if (!fulfillment) throw trackingUnavailable();
      const normalizedEvents = validateTracking(order, fulfillment, events);
      const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
      if (!Number.isSafeInteger(itemCount) || itemCount <= 0) throw trackingUnavailable();

      return {
        message: 'Order tracking retrieved.',
        data: {
          tracking: {
            orderNumber: order.orderNumber,
            orderStatus: 'PLACED' as const,
            placedAt: order.placedAt.toISOString(),
            itemCount,
            currency: 'USD' as const,
            total: decimalToCents(order.totalAmount),
            fulfillmentStatus: fulfillment.status,
            expectedDeliveryDate: fulfillment.expectedDeliveryDate,
            deliveryTimeZone: fulfillment.deliveryTimeZone,
            deliveredAt: fulfillment.deliveredAt?.toISOString() ?? null,
            events: normalizedEvents.reverse(),
          },
        },
      };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      if (error instanceof QueryFailedError) throw trackingUnavailable();
      throw internalError();
    }
  }
}

function validateTracking(
  order: OrderEntity,
  fulfillment: OrderFulfillmentEntity,
  events: OrderFulfillmentEventEntity[],
): TrackingEventPayload[] {
  if (!fulfillmentStages.includes(fulfillment.status) || fulfillment.deliveryTimeZone !== 'America/Los_Angeles') throw trackingUnavailable();
  if (fulfillment.expectedDeliveryDate !== null && !isCalendarDate(fulfillment.expectedDeliveryDate)) throw trackingUnavailable();
  if (events.length === 0) throw trackingUnavailable();

  const ids = new Set<string>();
  const sequences = new Set<number>();
  let previousTime = Number.NEGATIVE_INFINITY;
  let previousStageIndex = 0;
  let firstDeliveredAt: number | null = null;
  const payload: TrackingEventPayload[] = [];
  for (const [index, event] of events.entries()) {
    const stageIndex = fulfillmentStages.indexOf(event.stage);
    const occurredAt = event.occurredAt.getTime();
    if (!uuidPattern.test(event.id) || ids.has(event.id)
      || !Number.isInteger(event.sequence) || event.sequence <= 0 || sequences.has(event.sequence)
      || event.sequence !== index + 1 || stageIndex < 0
      || (index > 0 && (stageIndex < previousStageIndex || stageIndex > previousStageIndex + 1))
      || !Number.isFinite(occurredAt) || occurredAt < previousTime
      || event.message.trim().length === 0 || [...event.message].length > 500
      || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u.test(event.message)) throw trackingUnavailable();
    if (index === 0 && (event.stage !== 'ORDER_PLACED' || occurredAt !== order.placedAt.getTime())) throw trackingUnavailable();
    if (event.stage === 'DELIVERED' && firstDeliveredAt === null) firstDeliveredAt = occurredAt;
    ids.add(event.id);
    sequences.add(event.sequence);
    previousTime = occurredAt;
    previousStageIndex = stageIndex;
    payload.push({ id: event.id, sequence: event.sequence, stage: event.stage, occurredAt: event.occurredAt.toISOString(), message: event.message });
  }
  if (events[events.length - 1]?.stage !== fulfillment.status) throw trackingUnavailable();
  if (fulfillment.status === 'DELIVERED') {
    if (firstDeliveredAt === null || fulfillment.deliveredAt?.getTime() !== firstDeliveredAt) throw trackingUnavailable();
  } else if (fulfillment.deliveredAt !== null) throw trackingUnavailable();
  return payload;
}

function isCalendarDate(value: string): boolean {
  const match = localDatePattern.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function decimalToCents(value: string): number {
  const match = /^(\d+)(?:\.(\d{1,4}))?$/.exec(value);
  if (!match) throw trackingUnavailable();
  const fraction = (match[2] ?? '').padEnd(4, '0');
  if (fraction.slice(2) !== '00') throw trackingUnavailable();
  const cents = BigInt(match[1]) * 100n + BigInt(fraction.slice(0, 2));
  const result = Number(cents);
  if (!Number.isSafeInteger(result) || result < 0) throw trackingUnavailable();
  return result;
}

function digestToken(token: string): Buffer { return createHash('sha256').update(token).digest(); }
function orderNotFound(): TrackingError { return new TrackingError(HttpStatus.NOT_FOUND, 'ORDER_NOT_FOUND', 'No matching order is available. Check your order number and billing email in the browser used at checkout.'); }
function trackingUnavailable(): TrackingError { return new TrackingError(HttpStatus.SERVICE_UNAVAILABLE, 'TRACKING_UNAVAILABLE', 'Order tracking is temporarily unavailable. Please try again later.'); }
function internalError(): TrackingError { return new TrackingError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.'); }
