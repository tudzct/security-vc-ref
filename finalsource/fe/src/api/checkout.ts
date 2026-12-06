import axios from 'axios';
import { httpClient } from './httpClient';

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

export interface CheckoutContact { email: string; phone: string }
export interface CheckoutOptions {
  countries: Array<{ code: string; name: string; regions: Array<{ code: string; name: string; cities: Array<{ code: string; name: string }> }> }>;
  paymentMethods: Array<{ code: string; enabled: boolean }>;
  pricing: { currency: 'USD'; shipping: number; discount: number; tax: number };
}

export interface CheckoutQuoteItem {
  productId: string;
  variantId: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CheckoutOrder {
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
  items: CheckoutQuoteItem[];
  totals: { subtotal: number; discount: number; shipping: number; tax: number; total: number };
  order: CheckoutOrder | null;
}

export interface QuoteInput {
  expectedCartRevision: number;
  contact: CheckoutContact;
  billingAddress: CheckoutAddress;
  shipToDifferentAddress: boolean;
  shippingAddress: CheckoutAddress | null;
  paymentMethod: 'CASH_ON_DELIVERY';
  orderNotes: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readEnvelopeData(value: unknown): Record<string, unknown> {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !isRecord(value.data)) {
    throw new Error('Unable to load checkout information. Please try again.');
  }
  return value.data;
}

function readOptions(value: unknown): CheckoutOptions {
  const data = readEnvelopeData(value);
  if (!Array.isArray(data.countries) || !Array.isArray(data.paymentMethods) || !isRecord(data.pricing) ||
    data.pricing.currency !== 'USD' || !Number.isSafeInteger(data.pricing.shipping) || !Number.isSafeInteger(data.pricing.discount) || !Number.isSafeInteger(data.pricing.tax)) {
    throw new Error('Unable to load checkout information. Please try again.');
  }
  return data as unknown as CheckoutOptions;
}

function isOrder(value: unknown): value is CheckoutOrder {
  return isRecord(value) && typeof value.id === 'string' && typeof value.orderNumber === 'string' &&
    typeof value.quoteId === 'string' && value.status === 'PLACED' && value.paymentMethod === 'CASH_ON_DELIVERY' &&
    value.paymentStatus === 'UNPAID' && value.currency === 'USD' && Number.isSafeInteger(value.total) && typeof value.placedAt === 'string';
}

function isQuoteItem(value: unknown): value is CheckoutQuoteItem {
  if (!isRecord(value) || !isRecord(value.options)) return false;
  const options = value.options;
  return typeof value.productId === 'string' && typeof value.variantId === 'string' && typeof value.name === 'string' &&
    ['color', 'size', 'memory', 'storage'].every((key) => options[key] === null || typeof options[key] === 'string') &&
    (value.imageUrl === null || typeof value.imageUrl === 'string') && Number.isInteger(value.quantity) &&
    Number(value.quantity) >= 1 && Number(value.quantity) <= 99 && Number.isSafeInteger(value.unitPrice) &&
    Number(value.unitPrice) >= 0 && Number.isSafeInteger(value.lineTotal) && Number(value.lineTotal) >= 0;
}

function readQuote(value: unknown): CheckoutQuote {
  const data = readEnvelopeData(value);
  const quote = data.checkout;
  const totals = isRecord(quote) ? quote.totals : null;
  if (!isRecord(quote) || typeof quote.quoteId !== 'string' || !['READY', 'EXPIRED', 'PLACED'].includes(String(quote.status)) ||
    !Number.isInteger(quote.cartRevision) || typeof quote.expiresAt !== 'string' || quote.currency !== 'USD' ||
    !Array.isArray(quote.items) || quote.items.length === 0 || !quote.items.every(isQuoteItem) || !isRecord(totals) ||
    !['subtotal', 'discount', 'shipping', 'tax', 'total'].every((key) => Number.isSafeInteger(totals[key])) ||
    !(quote.order === null || isOrder(quote.order))) {
    throw new Error('Unable to load checkout information. Please try again.');
  }
  return quote as unknown as CheckoutQuote;
}

export async function getCheckoutOptions(signal?: AbortSignal): Promise<CheckoutOptions> {
  const response = await httpClient.get<unknown>('/v1/checkout/options', { signal, withCredentials: true });
  return readOptions(response.data);
}

export async function createCheckoutQuote(input: QuoteInput, signal?: AbortSignal): Promise<CheckoutQuote> {
  const response = await httpClient.post<unknown>('/v1/checkout/quotes', input, { signal, withCredentials: true });
  return readQuote(response.data);
}

export async function getCheckout(quoteId: string, signal?: AbortSignal): Promise<CheckoutQuote> {
  const response = await httpClient.get<unknown>(`/v1/checkout/quotes/${encodeURIComponent(quoteId)}`, { signal, withCredentials: true });
  return readQuote(response.data);
}

export async function placeCheckoutOrder(quoteId: string): Promise<CheckoutOrder> {
  const response = await httpClient.post<unknown>('/v1/orders', { quoteId }, { withCredentials: true });
  const data = readEnvelopeData(response.data);
  if (!isOrder(data.order)) throw new Error('Unable to load checkout information. Please try again.');
  return data.order;
}

export function checkoutErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (isRecord(body) && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return error instanceof Error ? error.message : 'Unable to complete your request. Please try again later.';
}
