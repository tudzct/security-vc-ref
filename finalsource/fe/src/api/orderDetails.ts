import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';
export interface Address { firstName: string; lastName: string; company: string | null; addressLine: string; countryCode: string; regionCode: string; cityCode: string; postalCode: string }
export interface OrderDetails {
  id: string; orderNumber: string; orderStatus: 'PLACED'; paymentMethod: 'CASH_ON_DELIVERY'; paymentStatus: 'UNPAID'; placedAt: string; currency: 'USD'; itemCount: number;
  items: Array<{ productId: string; variantId: string; name: string; categoryName: string | null; options: Record<string, string | null>; imageUrl: string | null; quantity: number; unitPrice: number; lineTotal: number }>;
  totals: { subtotal: number; discount: number; shipping: number; tax: number; total: number }; billingAddress: Address; shippingAddress: Address;
  contact: { email: string; phone: string }; orderNotes: string | null;
  tracking: { fulfillmentStatus: FulfillmentStage; expectedDeliveryDate: string | null; deliveryTimeZone: 'America/Los_Angeles'; deliveredAt: string | null; events: Array<{ id: string; sequence: number; stage: FulfillmentStage; occurredAt: string; message: string }> };
}
export interface OrderDetailsUiError { kind: 'unauthenticated' | 'not-found' | 'validation' | 'network' | 'shape' | 'service'; message: string }

export async function fetchOrderDetails(orderId: string, account: boolean, signal?: AbortSignal): Promise<OrderDetails> {
  if (!uuidPattern.test(orderId)) throw { kind: 'validation', message: 'Please correct the highlighted fields.' } satisfies OrderDetailsUiError;
  try {
    const path = account ? `/v1/account/orders/${encodeURIComponent(orderId)}` : `/v1/checkout/orders/${encodeURIComponent(orderId)}`;
    const response = await httpClient.get<ApiSuccess<{ order: unknown }>>(path, { signal });
    if (!isOrder(response.data.data?.order)) throw new Error('MALFORMED_ORDER_DETAILS');
    return response.data.data.order;
  } catch (error: unknown) { throw asOrderDetailsError(error); }
}

export function asOrderDetailsError(error: unknown): OrderDetailsUiError {
  if (isUiError(error)) return error;
  if (error instanceof Error && error.message === 'MALFORMED_ORDER_DETAILS') return { kind: 'shape', message: 'Unable to load order details. Please try again.' };
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) return { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
    if (error.response.status === 401) return { kind: 'unauthenticated', message: error.response.data.message };
    if (error.response.status === 404) return { kind: 'not-found', message: 'This order is not available.' };
    if (error.response.status === 400) return { kind: 'validation', message: error.response.data.message };
    return { kind: 'service', message: error.response.data.message || 'Unable to load order details. Please try again.' };
  }
  return { kind: 'service', message: 'Unable to load order details. Please try again.' };
}

function isOrder(value: unknown): value is OrderDetails {
  if (!record(value) || !uuidPattern.test(String(value.id)) || typeof value.orderNumber !== 'string' || value.orderStatus !== 'PLACED' || value.paymentMethod !== 'CASH_ON_DELIVERY' || value.paymentStatus !== 'UNPAID' || value.currency !== 'USD' || !dateTime(value.placedAt) || !positiveInteger(value.itemCount) || !Array.isArray(value.items) || value.items.length === 0 || !value.items.every(isItem) || !record(value.totals) || !money(value.totals.subtotal) || !money(value.totals.discount) || !money(value.totals.shipping) || !money(value.totals.tax) || !money(value.totals.total) || !isAddress(value.billingAddress) || !isAddress(value.shippingAddress) || !record(value.contact) || typeof value.contact.email !== 'string' || typeof value.contact.phone !== 'string' || !(value.orderNotes === null || typeof value.orderNotes === 'string') || !record(value.tracking)) return false;
  const items = value.items as OrderDetails['items']; const totals = value.totals as OrderDetails['totals']; const tracking = value.tracking as Record<string, unknown>;
  return items.reduce((sum, item) => sum + item.quantity, 0) === value.itemCount && items.reduce((sum, item) => sum + item.lineTotal, 0) === totals.subtotal && totals.total === totals.subtotal - totals.discount + totals.shipping + totals.tax && stages.includes(String(tracking.fulfillmentStatus) as FulfillmentStage) && tracking.deliveryTimeZone === 'America/Los_Angeles' && (tracking.expectedDeliveryDate === null || typeof tracking.expectedDeliveryDate === 'string') && (tracking.deliveredAt === null || dateTime(tracking.deliveredAt)) && Array.isArray(tracking.events) && tracking.events.length > 0 && tracking.events.every(isEvent);
}
function isItem(value: unknown): boolean { return record(value) && uuidPattern.test(String(value.productId)) && uuidPattern.test(String(value.variantId)) && typeof value.name === 'string' && value.name.length > 0 && (value.categoryName === null || typeof value.categoryName === 'string') && record(value.options) && (value.imageUrl === null || typeof value.imageUrl === 'string') && positiveInteger(value.quantity) && money(value.unitPrice) && money(value.lineTotal) && value.lineTotal === Number(value.unitPrice) * Number(value.quantity); }
function isAddress(value: unknown): boolean { return record(value) && ['firstName','lastName','addressLine','countryCode','regionCode','cityCode','postalCode'].every((key) => typeof value[key] === 'string') && (value.company === null || typeof value.company === 'string'); }
function isEvent(value: unknown, index: number): boolean { return record(value) && uuidPattern.test(String(value.id)) && value.sequence === index + 1 && stages.includes(String(value.stage) as FulfillmentStage) && dateTime(value.occurredAt) && typeof value.message === 'string' && value.message.length > 0; }
function isUiError(value: unknown): value is OrderDetailsUiError { return record(value) && ['unauthenticated','not-found','validation','network','shape','service'].includes(String(value.kind)) && typeof value.message === 'string'; }
function record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function money(value: unknown): boolean { return Number.isSafeInteger(value) && Number(value) >= 0; }
function positiveInteger(value: unknown): boolean { return Number.isSafeInteger(value) && Number(value) > 0; }
function dateTime(value: unknown): boolean { return typeof value === 'string' && Number.isFinite(Date.parse(value)); }
const stages: FulfillmentStage[] = ['ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED'];
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
