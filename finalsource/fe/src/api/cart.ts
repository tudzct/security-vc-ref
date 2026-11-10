import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type CartLineStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE';
export interface CartLine {
  variantId: string; productId: string; slug: string; name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null; quantity: number; maxQuantity: number; status: CartLineStatus;
  unitPrice: number | null; compareAtPrice: number | null; lineTotal: number | null;
}
export interface Cart {
  revision: number; currency: 'USD'; items: CartLine[]; itemCount: number;
  totals: { subtotal: number | null; discount: 0; shipping: null; tax: null; estimatedTotal: number | null; isFinal: false };
  eligibleForCheckout: boolean;
}
export interface CartData { cart: Cart }
export interface SafeCartError { statusCode?: number; code: string; message: string; fieldErrors: Record<string, string[]> }

export async function loadCart(signal?: AbortSignal): Promise<ApiSuccess<CartData>> {
  const response = await httpClient.get<ApiSuccess<CartData>>('/v1/cart', { signal });
  return response.data;
}
export async function addCartItem(variantId: string, quantity: number, expectedRevision: number): Promise<ApiSuccess<CartData>> {
  const response = await httpClient.post<ApiSuccess<CartData>>('/v1/cart/items', { variantId, quantity, expectedRevision });
  return response.data;
}
export async function replaceCart(items: Array<{ variantId: string; quantity: number }>, expectedRevision: number): Promise<ApiSuccess<CartData>> {
  const response = await httpClient.put<ApiSuccess<CartData>>('/v1/cart', { items, expectedRevision });
  return response.data;
}
export function toSafeCartError(error: unknown): SafeCartError {
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please try again.', fieldErrors: {} };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { statusCode: error.response.status, code: 'UNEXPECTED_RESPONSE', message: 'Unable to update your cart. Please try again.', fieldErrors: {} };
  return { statusCode: body.statusCode, code: body.code ?? 'REQUEST_FAILED', message: body.message, fieldErrors: body.errors ?? {} };
}
