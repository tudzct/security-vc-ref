import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { CartResponse } from './cart';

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

export interface CheckoutForm {
  expectedCartRevision: number;
  contact: { email: string; phone: string };
  billingAddress: CheckoutAddress;
  shipToDifferentAddress: boolean;
  shippingAddress: CheckoutAddress | null;
  paymentMethod: 'CASH_ON_DELIVERY' | 'VENMO' | 'PAYPAL' | 'AMAZON_PAY' | 'CARD';
  orderNotes: string | null;
}

export interface CheckoutOptions {
  countries: Array<{ code: string; name: string; regions: Array<{ code: string; name: string; cities: Array<{ code: string; name: string }> }> }>;
  paymentMethods: Array<{ code: CheckoutForm['paymentMethod']; enabled: boolean }>;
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

export interface PlacedOrder {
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

export interface CheckoutSnapshot {
  quoteId: string;
  status: 'READY' | 'EXPIRED' | 'PLACED';
  cartRevision: number;
  expiresAt: string;
  currency: 'USD';
  items: CheckoutItem[];
  totals: { subtotal: number; discount: number; shipping: number; tax: number; total: number };
  order: PlacedOrder | null;
}

function unwrap<T>(value: ApiSuccess<T>): T {
  if (value.success !== true || !value.data) throw new Error('Unexpected checkout response');
  return value.data;
}

export async function getCheckoutOptions(): Promise<CheckoutOptions> {
  return unwrap((await httpClient.get<ApiSuccess<CheckoutOptions>>('/v1/checkout/options')).data);
}

export async function createCheckoutQuote(input: CheckoutForm): Promise<CheckoutSnapshot> {
  return unwrap((await httpClient.post<ApiSuccess<{ checkout: CheckoutSnapshot }>>('/v1/checkout/quotes', input)).data).checkout;
}

export async function getCheckoutQuote(quoteId: string): Promise<CheckoutSnapshot> {
  return unwrap((await httpClient.get<ApiSuccess<{ checkout: CheckoutSnapshot }>>(`/v1/checkout/quotes/${encodeURIComponent(quoteId)}`)).data).checkout;
}

export async function placeCheckoutOrder(quoteId: string): Promise<PlacedOrder> {
  return unwrap((await httpClient.post<ApiSuccess<{ order: PlacedOrder }>>('/v1/orders', { quoteId })).data).order;
}

export async function getCheckoutCart(): Promise<CartResponse> {
  const response = await httpClient.get<ApiSuccess<{ cart: CartResponse }>>('/v1/cart');
  return unwrap(response.data).cart;
}
