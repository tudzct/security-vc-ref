import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface CartLine {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  quantity: number;
  maxQuantity: number;
  status: 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE';
  unitPrice: number | null;
  compareAtPrice: number | null;
  lineTotal: number | null;
}

export interface CartResponse {
  revision: number;
  currency: 'USD';
  items: CartLine[];
  itemCount: number;
  totals: { subtotal: number | null; discount: 0; shipping: null; tax: null; estimatedTotal: number | null; isFinal: false };
  eligibleForCheckout: boolean;
}

interface CartPayload { cart: CartResponse }

export async function getCart(): Promise<CartResponse> {
  const response = await httpClient.get<ApiSuccess<CartPayload>>('/v1/cart');
  if (response.data.success !== true || !response.data.data?.cart) throw new Error('Unexpected cart response');
  return response.data.data.cart;
}

export async function addCartItem(input: { variantId: string; quantity: number; expectedRevision: number }): Promise<CartResponse> {
  const response = await httpClient.post<ApiSuccess<CartPayload>>('/v1/cart/items', input);
  if (response.data.success !== true || !response.data.data?.cart) throw new Error('Unexpected cart response');
  return response.data.data.cart;
}

export async function updateCart(input: { expectedRevision: number; items: Array<{ variantId: string; quantity: number }> }): Promise<CartResponse> {
  const response = await httpClient.put<ApiSuccess<CartPayload>>('/v1/cart', input);
  if (response.data.success !== true || !response.data.data?.cart) throw new Error('Unexpected cart response');
  return response.data.data.cart;
}

export function publishCartChanged(): void {
  window.dispatchEvent(new Event('cart:updated'));
}
