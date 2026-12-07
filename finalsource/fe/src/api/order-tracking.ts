import axios from 'axios';
import { httpClient } from './httpClient';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';
export interface OrderTrackingLookup { orderNumber: string; billingEmail: string }
export interface OrderTrackingEvent {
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
  events: OrderTrackingEvent[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isIsoDateTime(value: unknown): value is string {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return false;
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
}

function isStage(value: unknown): value is FulfillmentStage {
  return value === 'ORDER_PLACED' || value === 'PACKAGING' || value === 'ON_THE_ROAD' || value === 'DELIVERED';
}

function isTrackingEvent(value: unknown): value is OrderTrackingEvent {
  return isRecord(value) && typeof value.id === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.id) &&
    Number.isInteger(value.sequence) && Number(value.sequence) > 0 && isStage(value.stage) && isIsoDateTime(value.occurredAt) &&
    typeof value.message === 'string' && value.message.trim().length > 0 && [...value.message].length <= 500;
}

function isValidExpectedDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function readTrackingEnvelope(value: unknown): OrderTracking {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !isRecord(value.data) || !isRecord(value.data.tracking)) {
    throw new Error('Unable to load tracking information. Please try again.');
  }
  const tracking = value.data.tracking;
  if (typeof tracking.orderNumber !== 'string' || tracking.orderStatus !== 'PLACED' || !isIsoDateTime(tracking.placedAt) ||
    !Number.isSafeInteger(tracking.itemCount) || Number(tracking.itemCount) <= 0 || tracking.currency !== 'USD' ||
    !Number.isSafeInteger(tracking.total) || Number(tracking.total) < 0 || !isStage(tracking.fulfillmentStatus) ||
    !(tracking.expectedDeliveryDate === null || isValidExpectedDate(tracking.expectedDeliveryDate)) ||
    typeof tracking.deliveryTimeZone !== 'string' || !tracking.deliveryTimeZone ||
    !(tracking.deliveredAt === null || isIsoDateTime(tracking.deliveredAt)) ||
    !Array.isArray(tracking.events) || tracking.events.length === 0 || !tracking.events.every(isTrackingEvent)) {
    throw new Error('Unable to load tracking information. Please try again.');
  }
  const events = tracking.events as OrderTrackingEvent[];
  if (events.some((event, index) => index > 0 && events[index - 1].sequence <= event.sequence)) {
    throw new Error('Unable to load tracking information. Please try again.');
  }
  const chronologicalEvents = [...events].reverse();
  let previousTime = Number.NEGATIVE_INFINITY;
  let previousStageIndex = -1;
  const stageOrder: FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];
  for (const [index, event] of chronologicalEvents.entries()) {
    const stageIndex = stageOrder.indexOf(event.stage);
    const occurredAt = Date.parse(event.occurredAt);
    if (stageIndex < 0 || stageIndex < previousStageIndex || stageIndex > previousStageIndex + 1 || occurredAt < previousTime) {
      throw new Error('Unable to load tracking information. Please try again.');
    }
    if (index === 0 && (event.sequence !== 1 || event.stage !== 'ORDER_PLACED' || event.occurredAt !== tracking.placedAt)) {
      throw new Error('Unable to load tracking information. Please try again.');
    }
    previousStageIndex = stageIndex;
    previousTime = occurredAt;
  }
  if (events[0].stage !== tracking.fulfillmentStatus) throw new Error('Unable to load tracking information. Please try again.');
  const deliveredEvents = chronologicalEvents.filter((event) => event.stage === 'DELIVERED');
  if (tracking.fulfillmentStatus === 'DELIVERED') {
    if (deliveredEvents.length === 0 || tracking.deliveredAt !== deliveredEvents[0].occurredAt) {
      throw new Error('Unable to load tracking information. Please try again.');
    }
  } else if (tracking.deliveredAt !== null || deliveredEvents.length > 0) {
    throw new Error('Unable to load tracking information. Please try again.');
  }
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tracking.deliveryTimeZone }).format(new Date(tracking.placedAt));
  } catch {
    throw new Error('Unable to load tracking information. Please try again.');
  }
  return tracking as unknown as OrderTracking;
}

export async function lookupOrderTracking(lookup: OrderTrackingLookup, signal?: AbortSignal): Promise<OrderTracking> {
  const response = await httpClient.post<unknown>('/v1/orders/track', lookup, { signal, withCredentials: true });
  return readTrackingEnvelope(response.data);
}

export function orderTrackingErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (isRecord(body) && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return error instanceof Error ? error.message : 'Unable to complete your request. Please try again later.';
}
