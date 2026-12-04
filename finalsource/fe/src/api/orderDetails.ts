import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';
export interface OrderDetailItem {
  productId: string;
  variantId: string;
  name: string;
  categoryName: string | null;
  options: Record<string, string | null>;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}
export interface OrderAddress {
  firstName: string; lastName: string; company: string | null; addressLine: string;
  countryCode: string; regionCode: string; cityCode: string; postalCode: string;
}
export interface OrderDetails {
  id: string; orderNumber: string; orderStatus: 'PLACED'; paymentMethod: 'CASH_ON_DELIVERY'; paymentStatus: 'UNPAID';
  placedAt: string; currency: 'USD'; itemCount: number; items: OrderDetailItem[];
  totals: { subtotal: number; discount: number; shipping: number; tax: number; total: number };
  billingAddress: OrderAddress; shippingAddress: OrderAddress; contact: { email: string; phone: string }; orderNotes: string | null;
  tracking: { fulfillmentStatus: FulfillmentStage; expectedDeliveryDate: string | null; deliveryTimeZone: string; deliveredAt: string | null;
    events: Array<{ id: string; sequence: number; stage: FulfillmentStage; occurredAt: string; message: string }> };
}
export interface OrderReview {
  id: string;
  rating: number;
  feedback: string;
  createdAt: string;
}
export interface OrderReviewState {
  canSubmit: boolean;
  reason: 'NOT_DELIVERED' | 'ALREADY_REVIEWED' | null;
  review: OrderReview | null;
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const stages = new Set<FulfillmentStage>(['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED']);
const stageRank: Record<FulfillmentStage, number> = { ORDER_PLACED: 0, PACKAGING: 1, ON_THE_ROAD: 2, DELIVERED: 3 };
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isDate = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value));
const isAmount = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;

function isAddress(value: unknown): value is OrderAddress {
  return isRecord(value) && ['firstName', 'lastName', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode'].every((key) => typeof value[key] === 'string' && value[key]) &&
    (value.company === null || typeof value.company === 'string');
}

function isOrderDetails(value: unknown): value is OrderDetails {
  const totals = isRecord(value) ? value.totals : undefined;
  if (!isRecord(value) || !uuidPattern.test(String(value.id)) || typeof value.orderNumber !== 'string' || value.orderStatus !== 'PLACED' ||
    value.paymentMethod !== 'CASH_ON_DELIVERY' || value.paymentStatus !== 'UNPAID' || !isDate(value.placedAt) || value.currency !== 'USD' ||
    !Number.isSafeInteger(value.itemCount) || Number(value.itemCount) < 1 || !Array.isArray(value.items) || value.items.length === 0 ||
    !isRecord(totals) || !['subtotal', 'discount', 'shipping', 'tax', 'total'].every((key) => isAmount(totals[key])) ||
    !isAddress(value.billingAddress) || !isAddress(value.shippingAddress) || !isRecord(value.contact) ||
    typeof value.contact.email !== 'string' || typeof value.contact.phone !== 'string' || !(value.orderNotes === null || typeof value.orderNotes === 'string') || !isRecord(value.tracking)) return false;
  const items = value.items as unknown[];
  let quantity = 0;
  let subtotal = 0;
  for (const item of items) {
    if (!isRecord(item) || !uuidPattern.test(String(item.productId)) || !uuidPattern.test(String(item.variantId)) || typeof item.name !== 'string' || !item.name ||
      !(item.categoryName === null || typeof item.categoryName === 'string') || !isRecord(item.options) || Object.values(item.options).some((entry) => entry !== null && typeof entry !== 'string') ||
      !(item.imageUrl === null || typeof item.imageUrl === 'string') || !Number.isSafeInteger(item.quantity) || Number(item.quantity) < 1 || !isAmount(item.unitPrice) || !isAmount(item.lineTotal) ||
      Number(item.quantity) * Number(item.unitPrice) !== item.lineTotal) return false;
    quantity += Number(item.quantity); subtotal += Number(item.lineTotal);
    if (!Number.isSafeInteger(quantity) || !Number.isSafeInteger(subtotal)) return false;
  }
  if (quantity !== value.itemCount || subtotal !== totals.subtotal || Number(totals.subtotal) - Number(totals.discount) + Number(totals.shipping) + Number(totals.tax) !== totals.total) return false;
  const tracking = value.tracking as Record<string, unknown>;
  if (typeof tracking.fulfillmentStatus !== 'string' || !stages.has(tracking.fulfillmentStatus as FulfillmentStage) || typeof tracking.deliveryTimeZone !== 'string' ||
    !(tracking.expectedDeliveryDate === null || typeof tracking.expectedDeliveryDate === 'string') || !(tracking.deliveredAt === null || isDate(tracking.deliveredAt)) ||
    !Array.isArray(tracking.events) || tracking.events.length === 0) return false;
  let previousRank = -1; let previousTime = Number.NEGATIVE_INFINITY;
  for (let index = 0; index < tracking.events.length; index += 1) {
    const event = tracking.events[index];
    if (!isRecord(event) || !uuidPattern.test(String(event.id)) || event.sequence !== index + 1 || typeof event.stage !== 'string' || !stages.has(event.stage as FulfillmentStage) ||
      !isDate(event.occurredAt) || typeof event.message !== 'string' || !event.message || Array.from(event.message).length > 500) return false;
    const rank = stageRank[event.stage as FulfillmentStage]; const time = Date.parse(event.occurredAt);
    if (rank < previousRank || rank > previousRank + 1 || time < previousTime || (index === 0 && (event.stage !== 'ORDER_PLACED' || time !== Date.parse(value.placedAt)))) return false;
    previousRank = rank; previousTime = time;
  }
  const last = tracking.events[tracking.events.length - 1] as Record<string, unknown>;
  return last.stage === tracking.fulfillmentStatus && (tracking.fulfillmentStatus === 'DELIVERED' ? tracking.deliveredAt === last.occurredAt : tracking.deliveredAt === null);
}

export async function getOrderDetails(orderId: string, access: 'account' | 'checkout', signal?: AbortSignal): Promise<OrderDetails> {
  if (!uuidPattern.test(orderId)) throw new Error('Invalid order id');
  const path = access === 'account' ? `/v1/account/orders/${encodeURIComponent(orderId)}` : `/v1/checkout/orders/${encodeURIComponent(orderId)}`;
  const response = await httpClient.get<ApiSuccess<{ order: OrderDetails }> & { data: { order: unknown } }>(path, { signal });
  if (response.data.success !== true || response.data.message !== 'Order details retrieved.' || !isOrderDetails(response.data.data?.order)) throw new Error('Invalid order details response');
  return response.data.data.order;
}

function isOrderReview(value: unknown): value is OrderReview {
  return isRecord(value) && uuidPattern.test(String(value.id)) && Number.isInteger(value.rating) && Number(value.rating) >= 1 && Number(value.rating) <= 5 &&
    typeof value.feedback === 'string' && Array.from(value.feedback).length >= 1 && Array.from(value.feedback).length <= 2000 && isDate(value.createdAt);
}

function isOrderReviewState(value: unknown): value is OrderReviewState {
  if (!isRecord(value) || typeof value.canSubmit !== 'boolean' || !(value.reason === null || value.reason === 'NOT_DELIVERED' || value.reason === 'ALREADY_REVIEWED')) return false;
  if (!(value.review === null || isOrderReview(value.review))) return false;
  if (value.review) return value.canSubmit === false && value.reason === 'ALREADY_REVIEWED';
  return value.reason === null ? value.canSubmit : value.canSubmit === false;
}

export async function getOrderReview(orderId: string, signal?: AbortSignal): Promise<OrderReviewState> {
  if (!uuidPattern.test(orderId)) throw new Error('Invalid order id');
  const response = await httpClient.get<ApiSuccess<OrderReviewState>>(`/v1/account/orders/${encodeURIComponent(orderId)}/review`, { signal });
  if (response.data.success !== true || response.data.message !== 'Order review retrieved.' || !isOrderReviewState(response.data.data)) throw new Error('Invalid order review response');
  return response.data.data;
}

export async function submitOrderReview(orderId: string, body: { rating: number; feedback: string }): Promise<OrderReview> {
  if (!uuidPattern.test(orderId)) throw new Error('Invalid order id');
  const response = await httpClient.post<ApiSuccess<{ review: OrderReview }>>(`/v1/account/orders/${encodeURIComponent(orderId)}/review`, body);
  if (response.data.success !== true || response.data.message !== 'Review submitted.' || !isRecord(response.data.data) || !isOrderReview(response.data.data.review)) throw new Error('Invalid order review response');
  return response.data.data.review;
}

export function apiError(error: unknown): { status?: number; message?: string; code?: string; connected: boolean } {
  if (!axios.isAxiosError<ApiError>(error)) return { connected: true };
  const body = error.response?.data;
  return { status: error.response?.status, message: body?.message, code: body?.code, connected: Boolean(error.response) };
}
