import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export const trackingStages = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'] as const;
export type TrackingStage = typeof trackingStages[number];

export interface TrackingEvent {
  id: string;
  sequence: number;
  stage: TrackingStage;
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
  fulfillmentStatus: TrackingStage;
  expectedDeliveryDate: string | null;
  deliveryTimeZone: 'America/Los_Angeles';
  deliveredAt: string | null;
  events: TrackingEvent[];
}

export interface TrackingLookupInput { orderNumber: string; billingEmail: string }
export interface TrackingUiError {
  kind: 'validation' | 'not-found' | 'unavailable' | 'network' | 'shape';
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export async function trackOrder(input: TrackingLookupInput, signal?: AbortSignal): Promise<OrderTracking> {
  try {
    const response = await httpClient.post<ApiSuccess<{ tracking: OrderTracking }>>('/v1/orders/track', input, { signal });
    if (!isTrackingEnvelope(response.data)) throw shapeError();
    return response.data.data.tracking;
  } catch (error: unknown) {
    throw mapTrackingError(error);
  }
}

function isTrackingEnvelope(value: unknown): value is ApiSuccess<{ tracking: OrderTracking }> {
  return isRecord(value) && value.success === true && typeof value.message === 'string'
    && isRecord(value.data) && isTracking(value.data.tracking);
}

function isTracking(value: unknown): value is OrderTracking {
  if (!isRecord(value) || typeof value.orderNumber !== 'string' || codePointLength(value.orderNumber) < 1
    || codePointLength(value.orderNumber) > 100 || hasControlCharacters(value.orderNumber)
    || value.orderStatus !== 'PLACED' || !isTimestamp(value.placedAt)
    || !isPositiveInteger(value.itemCount) || value.currency !== 'USD' || !isNonnegativeInteger(value.total)
    || !isStage(value.fulfillmentStatus) || (value.expectedDeliveryDate !== null
      && (typeof value.expectedDeliveryDate !== 'string' || !isLocalDate(value.expectedDeliveryDate)))
    || value.deliveryTimeZone !== 'America/Los_Angeles'
    || (value.deliveredAt !== null && !isTimestamp(value.deliveredAt))
    || !Array.isArray(value.events) || value.events.length === 0) return false;

  const ids = new Set<string>();
  const sequences = new Set<number>();
  let previousTime = Number.POSITIVE_INFINITY;
  let previousStageIndex: number | null = null;
  let firstDeliveredAt: number | null = null;
  for (let index = 0; index < value.events.length; index += 1) {
    const event = value.events[index];
    if (!isTrackingEvent(event) || ids.has(event.id) || sequences.has(event.sequence) || event.sequence !== value.events.length - index) return false;
    const eventTime = Date.parse(event.occurredAt);
    const stageIndex = trackingStages.indexOf(event.stage);
    if (eventTime > previousTime || (previousStageIndex !== null && (stageIndex > previousStageIndex || stageIndex < previousStageIndex - 1))) return false;
    if (event.stage === 'DELIVERED') firstDeliveredAt = eventTime;
    ids.add(event.id);
    sequences.add(event.sequence);
    previousTime = eventTime;
    previousStageIndex = stageIndex;
  }
  const earliest = value.events[value.events.length - 1];
  if (!earliest || earliest.sequence !== 1 || earliest.stage !== 'ORDER_PLACED' || Date.parse(earliest.occurredAt) !== Date.parse(value.placedAt)) return false;
  if (value.events[0]?.stage !== value.fulfillmentStatus) return false;
  if (value.fulfillmentStatus === 'DELIVERED') {
    if (value.deliveredAt === null || firstDeliveredAt === null || Date.parse(value.deliveredAt) !== firstDeliveredAt) return false;
  } else if (value.deliveredAt !== null) return false;
  return true;
}

function isTrackingEvent(value: unknown): value is TrackingEvent {
  return isRecord(value) && typeof value.id === 'string' && uuidPattern.test(value.id)
    && isPositiveInteger(value.sequence) && isStage(value.stage) && isTimestamp(value.occurredAt)
    && typeof value.message === 'string' && value.message.trim().length > 0 && codePointLength(value.message) <= 500
    && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u.test(value.message);
}

function mapTrackingError(error: unknown): TrackingUiError {
  if (isTrackingUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError();
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) return { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
  const body = error.response.data;
  if (error.response.status === 400) return {
    kind: 'validation',
    code: body?.code,
    message: typeof body?.message === 'string' ? body.message : 'Please correct the highlighted fields.',
    errors: body?.errors,
  };
  if (error.response.status === 404) return {
    kind: 'not-found',
    code: body?.code,
    message: 'No matching order is available. Check your order number and billing email in the browser used at checkout.',
  };
  if (error.response.status === 503) return {
    kind: 'unavailable',
    code: body?.code,
    message: 'Order tracking is temporarily unavailable. Please try again later.',
  };
  return { kind: 'unavailable', code: body?.code, message: 'Unable to complete your request. Please try again later.' };
}

function shapeError(): TrackingUiError { return { kind: 'shape', message: 'Unable to load tracking information. Please try again.' }; }
function isTrackingUiError(value: unknown): value is TrackingUiError { return isRecord(value) && typeof value.kind === 'string' && typeof value.message === 'string'; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function isStage(value: unknown): value is TrackingStage { return trackingStages.some((stage) => stage === value); }
function isTimestamp(value: unknown): value is string { return typeof value === 'string' && !Number.isNaN(Date.parse(value)); }
function isNonnegativeInteger(value: unknown): value is number { return Number.isSafeInteger(value) && Number(value) >= 0; }
function isPositiveInteger(value: unknown): value is number { return Number.isSafeInteger(value) && Number(value) > 0; }
function codePointLength(value: string): number { return [...value].length; }
function hasControlCharacters(value: string): boolean { return /[\u0000-\u001F\u007F-\u009F]/u.test(value); }
function isLocalDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.getUTCFullYear() === Number(match[1]) && date.getUTCMonth() === Number(match[2]) - 1 && date.getUTCDate() === Number(match[3]);
}
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
