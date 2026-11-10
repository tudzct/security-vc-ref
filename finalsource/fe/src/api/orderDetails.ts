import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';
import type { FulfillmentStatus } from './orderHistory';

export interface OrderAddress { readonly firstName: string; readonly lastName: string; readonly company: string | null; readonly addressLine: string; readonly countryCode: string; readonly regionCode: string; readonly cityCode: string; readonly postalCode: string }
export interface OrderDetailItem { readonly productId: string; readonly variantId: string; readonly name: string; readonly categoryName: string | null; readonly options: Readonly<Record<string, string | null>>; readonly imageUrl: string | null; readonly quantity: number; readonly unitPrice: number; readonly lineTotal: number }
export interface OrderDetailEvent { readonly id: string; readonly sequence: number; readonly stage: FulfillmentStatus; readonly occurredAt: string; readonly message: string }
export interface OrderDetail {
  readonly id: string; readonly orderNumber: string; readonly orderStatus: 'PLACED'; readonly paymentMethod: 'CASH_ON_DELIVERY'; readonly paymentStatus: 'UNPAID'; readonly placedAt: string; readonly currency: 'USD'; readonly itemCount: number;
  readonly items: readonly OrderDetailItem[];
  readonly totals: { readonly subtotal: number; readonly discount: number; readonly shipping: number; readonly tax: number; readonly total: number };
  readonly billingAddress: OrderAddress; readonly shippingAddress: OrderAddress; readonly contact: { readonly email: string; readonly phone: string }; readonly orderNotes: string | null;
  readonly tracking: { readonly fulfillmentStatus: FulfillmentStatus; readonly expectedDeliveryDate: string | null; readonly deliveryTimeZone: 'America/Los_Angeles'; readonly deliveredAt: string | null; readonly events: readonly OrderDetailEvent[] };
}

export interface OrderDetailSafeError { readonly code: string; readonly message: string; readonly statusCode?: number }
export class MalformedOrderDetailResponseError extends Error {}

export async function getOrderDetail(orderId: string, access: 'account' | 'browser', signal?: AbortSignal): Promise<ApiSuccess<{ readonly order: OrderDetail }>> {
  const path = access === 'account' ? `/v1/account/orders/${encodeURIComponent(orderId)}` : `/v1/checkout/orders/${encodeURIComponent(orderId)}`;
  const response = await httpClient.get<unknown>(path, { signal });
  if (!isSuccess(response.data)) throw new MalformedOrderDetailResponseError();
  return response.data;
}

export function toOrderDetailError(error: unknown): OrderDetailSafeError {
  if (error instanceof MalformedOrderDetailResponseError) return { code: 'MALFORMED_RESPONSE', message: 'Unable to load order details. Please try again.' };
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.' };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { code: 'MALFORMED_RESPONSE', message: 'Unable to load order details. Please try again.', statusCode: error.response.status };
  return { code: typeof body.code === 'string' ? body.code : 'REQUEST_FAILED', message: body.message, statusCode: error.response.status };
}

function isSuccess(value: unknown): value is ApiSuccess<{ readonly order: OrderDetail }> {
  return record(value) && value.success === true && typeof value.message === 'string' && record(value.data) && isOrder(value.data.order);
}

function isOrder(value: unknown): value is OrderDetail {
  if (!record(value) || !uuid(value.id) || typeof value.orderNumber !== 'string' || value.orderStatus !== 'PLACED' || value.paymentMethod !== 'CASH_ON_DELIVERY' || value.paymentStatus !== 'UNPAID' || value.currency !== 'USD' || !date(value.placedAt)) return false;
  if (!Array.isArray(value.items) || value.items.length === 0 || !value.items.every(isItem) || !integer(value.itemCount, 1) || value.items.reduce((sum, item) => sum + item.quantity, 0) !== value.itemCount) return false;
  if (!record(value.totals)) return false;
  const totalsRecord = value.totals;
  if (!['subtotal','discount','shipping','tax','total'].every((key) => integer(totalsRecord[key], 0))) return false;
  const totals = totalsRecord as unknown as OrderDetail['totals'];
  if (value.items.reduce((sum, item) => sum + item.lineTotal, 0) !== totals.subtotal || totals.discount > totals.subtotal || totals.total !== totals.subtotal - totals.discount + totals.shipping + totals.tax) return false;
  if (!address(value.billingAddress) || !address(value.shippingAddress) || !record(value.contact) || typeof value.contact.email !== 'string' || typeof value.contact.phone !== 'string' || !(value.orderNotes === null || typeof value.orderNotes === 'string')) return false;
  if (!record(value.tracking) || !stage(value.tracking.fulfillmentStatus) || value.tracking.deliveryTimeZone !== 'America/Los_Angeles' || !(value.tracking.expectedDeliveryDate === null || typeof value.tracking.expectedDeliveryDate === 'string') || !(value.tracking.deliveredAt === null || date(value.tracking.deliveredAt)) || !Array.isArray(value.tracking.events) || value.tracking.events.length === 0 || !value.tracking.events.every(isEvent)) return false;
  return value.tracking.events.every((event, index) => event.sequence === index + 1) && value.tracking.events.at(-1)?.stage === value.tracking.fulfillmentStatus;
}

function isItem(value: unknown): value is OrderDetailItem { return record(value) && uuid(value.productId) && uuid(value.variantId) && typeof value.name === 'string' && value.name.length > 0 && (value.categoryName === null || typeof value.categoryName === 'string') && record(value.options) && Object.values(value.options).every((part) => part === null || typeof part === 'string') && (value.imageUrl === null || typeof value.imageUrl === 'string') && integer(value.quantity, 1) && integer(value.unitPrice, 0) && integer(value.lineTotal, 0) && value.lineTotal === value.quantity * value.unitPrice; }
function isEvent(value: unknown): value is OrderDetailEvent { return record(value) && uuid(value.id) && integer(value.sequence, 1) && stage(value.stage) && date(value.occurredAt) && typeof value.message === 'string' && value.message.length > 0; }
function address(value: unknown): value is OrderAddress { return record(value) && ['firstName','lastName','addressLine','countryCode','regionCode','cityCode','postalCode'].every((key) => typeof value[key] === 'string' && value[key].length > 0) && (value.company === null || typeof value.company === 'string'); }
function stage(value: unknown): value is FulfillmentStatus { return value === 'ORDER_PLACED' || value === 'PACKAGING' || value === 'ON_THE_ROAD' || value === 'DELIVERED'; }
function uuid(value: unknown): value is string { return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
function date(value: unknown): value is string { return typeof value === 'string' && Number.isFinite(Date.parse(value)); }
function integer(value: unknown, minimum: number): value is number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum; }
function record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
