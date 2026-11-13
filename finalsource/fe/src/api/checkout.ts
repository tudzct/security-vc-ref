import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'VENMO' | 'PAYPAL' | 'AMAZON_PAY' | 'CARD';
export interface CheckoutAddress {
  firstName: string;
  lastName: string;
  company: string | null;
  addressLine: string;
  countryCode: string;
  regionCode: string;
  cityCode: string;
  postalCode: string;
}
export interface CheckoutOptions {
  countries: Array<{ code: string; name: string; regions: Array<{ code: string; name: string; cities: Array<{ code: string; name: string }> }> }>;
  paymentMethods: Array<{ code: PaymentMethod; enabled: boolean }>;
  pricing: { currency: 'USD'; shipping: number; discount: number; tax: number };
}
export interface CheckoutItem {
  productId: string;
  variantId: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}
export interface OrderConfirmation {
  id: string;
  orderNumber: string;
  quoteId: string;
  status: 'PLACED';
  paymentMethod: 'CASH_ON_DELIVERY';
  paymentStatus: 'UNPAID';
  currency: 'USD';
  total: number;
  placedAt: string;
}
export interface CheckoutQuote {
  quoteId: string;
  status: 'READY' | 'EXPIRED' | 'PLACED';
  cartRevision: number;
  expiresAt: string;
  currency: 'USD';
  items: CheckoutItem[];
  totals: { subtotal: number; discount: number; shipping: number; tax: number; total: number };
  order: OrderConfirmation | null;
}
export interface CreateCheckoutQuoteInput {
  expectedCartRevision: number;
  contact: { email: string; phone: string };
  billingAddress: CheckoutAddress;
  shipToDifferentAddress: boolean;
  shippingAddress: CheckoutAddress | null;
  paymentMethod: PaymentMethod;
  orderNotes: string | null;
}
export interface CheckoutUiError {
  kind: 'validation' | 'not-found' | 'conflict' | 'unavailable' | 'network' | 'shape';
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
  uncertainPlacement?: boolean;
}

export async function getCheckoutOptions(signal?: AbortSignal): Promise<CheckoutOptions> {
  try {
    const response = await httpClient.get<ApiSuccess<CheckoutOptions>>('/v1/checkout/options', { signal });
    if (!isOptionsEnvelope(response.data)) throw shapeError();
    return response.data.data;
  } catch (error: unknown) {
    throw mapCheckoutError(error, false);
  }
}

export async function createCheckoutQuote(input: CreateCheckoutQuoteInput, signal?: AbortSignal): Promise<CheckoutQuote> {
  try {
    const response = await httpClient.post<ApiSuccess<{ checkout: CheckoutQuote }>>('/v1/checkout/quotes', input, { signal });
    if (!isQuoteEnvelope(response.data)) throw shapeError();
    return response.data.data.checkout;
  } catch (error: unknown) {
    throw mapCheckoutError(error, false);
  }
}

export async function getCheckoutQuote(quoteId: string, signal?: AbortSignal): Promise<CheckoutQuote> {
  try {
    const response = await httpClient.get<ApiSuccess<{ checkout: CheckoutQuote }>>(`/v1/checkout/quotes/${encodeURIComponent(quoteId)}`, { signal });
    if (!isQuoteEnvelope(response.data)) throw shapeError();
    return response.data.data.checkout;
  } catch (error: unknown) {
    throw mapCheckoutError(error, false);
  }
}

export async function placeOrder(quoteId: string): Promise<{ order: OrderConfirmation; created: boolean }> {
  try {
    const response = await httpClient.post<ApiSuccess<{ order: OrderConfirmation }>>('/v1/orders', { quoteId });
    if (!isOrderEnvelope(response.data)) throw shapeError(true);
    return { order: response.data.data.order, created: response.status === 201 };
  } catch (error: unknown) {
    throw mapCheckoutError(error, true);
  }
}

function isOptionsEnvelope(value: unknown): value is ApiSuccess<CheckoutOptions> {
  if (!isSuccessEnvelope(value) || !isRecord(value.data)) return false;
  const data = value.data;
  return Array.isArray(data.countries)
    && data.countries.length > 0
    && data.countries.every(isCountry)
    && Array.isArray(data.paymentMethods)
    && data.paymentMethods.length === 5
    && data.paymentMethods.every((method) => isRecord(method) && isPaymentMethod(method.code) && typeof method.enabled === 'boolean')
    && isRecord(data.pricing)
    && data.pricing.currency === 'USD'
    && isNonnegativeInteger(data.pricing.shipping)
    && isNonnegativeInteger(data.pricing.discount)
    && isNonnegativeInteger(data.pricing.tax);
}
function isCountry(value: unknown): boolean {
  return isRecord(value) && typeof value.code === 'string' && typeof value.name === 'string'
    && Array.isArray(value.regions) && value.regions.every((region) => isRecord(region)
      && typeof region.code === 'string' && typeof region.name === 'string' && Array.isArray(region.cities)
      && region.cities.every((city) => isRecord(city) && typeof city.code === 'string' && typeof city.name === 'string'));
}
function isQuoteEnvelope(value: unknown): value is ApiSuccess<{ checkout: CheckoutQuote }> {
  return isSuccessEnvelope(value) && isRecord(value.data) && isQuote(value.data.checkout);
}
function isOrderEnvelope(value: unknown): value is ApiSuccess<{ order: OrderConfirmation }> {
  return isSuccessEnvelope(value) && isRecord(value.data) && isOrder(value.data.order);
}
function isSuccessEnvelope(value: unknown): value is { success: true; message: string; data: unknown } {
  return isRecord(value) && value.success === true && typeof value.message === 'string' && 'data' in value;
}
function isQuote(value: unknown): value is CheckoutQuote {
  if (!isRecord(value) || !isRecord(value.totals)) return false;
  const totals = value.totals;
  const status = value.status;
  const order = value.order;
  return typeof value.quoteId === 'string'
    && ['READY', 'EXPIRED', 'PLACED'].includes(String(status))
    && isNonnegativeInteger(value.cartRevision)
    && typeof value.expiresAt === 'string' && !Number.isNaN(Date.parse(value.expiresAt))
    && value.currency === 'USD'
    && Array.isArray(value.items) && value.items.length > 0 && value.items.every(isCheckoutItem)
    && ['subtotal', 'discount', 'shipping', 'tax', 'total'].every((key) => isNonnegativeInteger(totals[key]))
    && ((status === 'PLACED' && isOrder(order)) || (status !== 'PLACED' && order === null));
}
function isCheckoutItem(value: unknown): boolean {
  if (!isRecord(value) || !isRecord(value.options)) return false;
  const options = value.options;
  return typeof value.productId === 'string' && typeof value.variantId === 'string' && typeof value.name === 'string'
    && (value.imageUrl === null || typeof value.imageUrl === 'string')
    && isPositiveInteger(value.quantity) && isNonnegativeInteger(value.unitPrice) && isNonnegativeInteger(value.lineTotal)
    && value.lineTotal === value.unitPrice * value.quantity
    && ['color', 'size', 'memory', 'storage'].every((key) => options[key] === null || typeof options[key] === 'string');
}
function isOrder(value: unknown): value is OrderConfirmation {
  return isRecord(value) && typeof value.id === 'string' && typeof value.orderNumber === 'string' && value.orderNumber.length > 0
    && typeof value.quoteId === 'string' && value.status === 'PLACED' && value.paymentMethod === 'CASH_ON_DELIVERY'
    && value.paymentStatus === 'UNPAID' && value.currency === 'USD' && isNonnegativeInteger(value.total)
    && typeof value.placedAt === 'string' && !Number.isNaN(Date.parse(value.placedAt));
}
function mapCheckoutError(error: unknown, placement: boolean): CheckoutUiError {
  if (isCheckoutUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError(placement);
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) {
    return placement
      ? { kind: 'network', message: 'We could not confirm your order. Checking its status.', uncertainPlacement: true }
      : { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
  }
  const body = error.response.data;
  const message = typeof body?.message === 'string' ? body.message : 'Unable to complete your request. Please try again later.';
  const common = { message, code: body?.code, errors: body?.errors };
  if (error.response.status === 400) return { kind: 'validation', ...common };
  if (error.response.status === 404) return { kind: 'not-found', ...common };
  if (error.response.status === 409) return { kind: 'conflict', ...common };
  return { kind: 'unavailable', ...common };
}
function shapeError(placement = false): CheckoutUiError {
  return placement
    ? { kind: 'shape', message: 'We could not confirm your order. Checking its status.', uncertainPlacement: true }
    : { kind: 'shape', message: 'Unable to load checkout information. Please try again.' };
}
function isCheckoutUiError(value: unknown): value is CheckoutUiError {
  return isRecord(value) && typeof value.kind === 'string' && typeof value.message === 'string';
}
function isPaymentMethod(value: unknown): value is PaymentMethod { return ['CASH_ON_DELIVERY', 'VENMO', 'PAYPAL', 'AMAZON_PAY', 'CARD'].includes(String(value)); }
function isNonnegativeInteger(value: unknown): value is number { return Number.isInteger(value) && Number(value) >= 0; }
function isPositiveInteger(value: unknown): value is number { return Number.isInteger(value) && Number(value) > 0; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
