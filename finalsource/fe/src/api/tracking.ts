import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';

export interface TrackingEvent {
  id: string;
  sequence: number;
  stage: FulfillmentStage;
  occurredAt: string;
  message: string;
}

export interface OrderTracking {
  orderNumber: string;
  orderStatus: 'PLACED';
  placedAt: string;
  itemCount: number;
  currency: 'USD';
  total: number;
  fulfillmentStatus: FulfillmentStage;
  expectedDeliveryDate: string | null;
  deliveryTimeZone: string;
  deliveredAt: string | null;
  events: TrackingEvent[];
}

export interface TrackingLookup {
  orderNumber: string;
  billingEmail: string;
}

const stages = new Set<FulfillmentStage>(['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED']);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isTrackingEvent(value: unknown): value is TrackingEvent {
  if (typeof value !== 'object' || value === null) return false;
  const event = value as Partial<TrackingEvent>;
  return typeof event.id === 'string' && uuidPattern.test(event.id) && Number.isSafeInteger(event.sequence) &&
    (event.sequence ?? 0) > 0 && typeof event.stage === 'string' && stages.has(event.stage as FulfillmentStage) &&
    typeof event.occurredAt === 'string' && Number.isFinite(Date.parse(event.occurredAt)) &&
    typeof event.message === 'string' && Array.from(event.message).length > 0 && Array.from(event.message).length <= 500;
}

function isOrderTracking(value: unknown): value is OrderTracking {
  if (typeof value !== 'object' || value === null) return false;
  const tracking = value as Partial<OrderTracking>;
  if (typeof tracking.orderNumber !== 'string' || !tracking.orderNumber || tracking.orderStatus !== 'PLACED' ||
    typeof tracking.placedAt !== 'string' || !Number.isFinite(Date.parse(tracking.placedAt)) ||
    !Number.isSafeInteger(tracking.itemCount) || (tracking.itemCount ?? 0) < 1 || tracking.currency !== 'USD' ||
    !Number.isSafeInteger(tracking.total) || (tracking.total ?? -1) < 0 || typeof tracking.fulfillmentStatus !== 'string' ||
    !stages.has(tracking.fulfillmentStatus as FulfillmentStage) ||
    !(tracking.expectedDeliveryDate === null || isIsoDate(tracking.expectedDeliveryDate)) ||
    typeof tracking.deliveryTimeZone !== 'string' || typeof tracking.deliveredAt !== 'string' && tracking.deliveredAt !== null ||
    !Array.isArray(tracking.events) || tracking.events.length === 0 || !tracking.events.every(isTrackingEvent)) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tracking.deliveryTimeZone }).format(new Date(tracking.placedAt)); } catch { return false; }
  const events = tracking.events;
  if (events[0].sequence !== 1 || events[0].stage !== 'ORDER_PLACED' || Date.parse(events[0].occurredAt) !== Date.parse(tracking.placedAt)) return false;
  let priorRank = -1;
  let priorTime = Number.NEGATIVE_INFINITY;
  let deliveredAt: string | null = null;
  const ranks: Record<FulfillmentStage, number> = { ORDER_PLACED: 0, PACKAGING: 1, ON_THE_ROAD: 2, DELIVERED: 3 };
  for (let index = 0; index < events.length; index += 1) {
    const event = events[index];
    const rank = ranks[event.stage];
    const time = Date.parse(event.occurredAt);
    if ((index > 0 && event.sequence <= events[index - 1].sequence) || rank < priorRank || rank > priorRank + 1 || time < priorTime) return false;
    if (event.stage === 'DELIVERED' && deliveredAt === null) deliveredAt = event.occurredAt;
    priorRank = rank;
    priorTime = time;
  }
  if (events[events.length - 1].stage !== tracking.fulfillmentStatus) return false;
  if (tracking.fulfillmentStatus === 'DELIVERED') return typeof tracking.deliveredAt === 'string' && Number.isFinite(Date.parse(tracking.deliveredAt)) && tracking.deliveredAt === deliveredAt;
  return tracking.deliveredAt === null && deliveredAt === null;
}

export async function trackOrder(input: TrackingLookup, signal?: AbortSignal): Promise<OrderTracking> {
  const response = await httpClient.post<ApiSuccess<{ tracking: OrderTracking }>>('/v1/orders/track', input, { signal });
  const tracking: unknown = response.data.data?.tracking;
  if (response.data.success !== true || !isOrderTracking(tracking)) throw new Error('Unexpected tracking response');
  return tracking;
}
