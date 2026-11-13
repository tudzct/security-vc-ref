import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type CartLineStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE';
export interface CartLine {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  quantity: number;
  maxQuantity: number;
  status: CartLineStatus;
  unitPrice: number | null;
  compareAtPrice: number | null;
  lineTotal: number | null;
}
export interface Cart {
  revision: number;
  currency: 'USD';
  items: CartLine[];
  itemCount: number;
  totals: { subtotal: number | null; discount: 0; shipping: null; tax: null; estimatedTotal: number | null; isFinal: false };
  eligibleForCheckout: boolean;
}
export interface CartUiError {
  kind: 'validation' | 'not-found' | 'conflict' | 'service' | 'network' | 'shape';
  message: string;
  code?: string;
  uncertainMutation?: boolean;
}

export async function fetchCart(signal?: AbortSignal): Promise<Cart> {
  try {
    const response = await httpClient.get<ApiSuccess<{ cart: Cart }>>('/v1/cart', { signal });
    if (!isCartSuccess(response.data)) throw shapeError(false);
    return response.data.data.cart;
  } catch (error: unknown) {
    throw mapCartError(error, false);
  }
}

export async function addCartItem(input: { variantId: string; quantity: number; expectedRevision: number }): Promise<Cart> {
  try {
    const response = await httpClient.post<ApiSuccess<{ cart: Cart }>>('/v1/cart/items', input);
    if (!isCartSuccess(response.data)) throw shapeError(true);
    return response.data.data.cart;
  } catch (error: unknown) {
    throw mapCartError(error, true);
  }
}

export async function replaceCart(input: { expectedRevision: number; items: Array<{ variantId: string; quantity: number }> }): Promise<Cart> {
  try {
    const response = await httpClient.put<ApiSuccess<{ cart: Cart }>>('/v1/cart', input);
    if (!isCartSuccess(response.data)) throw shapeError(true);
    return response.data.data.cart;
  } catch (error: unknown) {
    throw mapCartError(error, true);
  }
}

function isCartSuccess(value: ApiSuccess<{ cart: Cart }>): boolean {
  const cart = value?.data?.cart;
  return value?.success === true
    && typeof value.message === 'string'
    && isRecord(cart)
    && Number.isInteger(cart.revision)
    && cart.revision >= 0
    && cart.currency === 'USD'
    && Array.isArray(cart.items)
    && cart.items.every(isCartLine)
    && Number.isInteger(cart.itemCount)
    && isRecord(cart.totals)
    && typeof cart.eligibleForCheckout === 'boolean';
}
function isCartLine(value: unknown): value is CartLine {
  if (!isRecord(value) || !isRecord(value.options)) return false;
  return typeof value.variantId === 'string'
    && typeof value.productId === 'string'
    && typeof value.slug === 'string'
    && typeof value.name === 'string'
    && Number.isInteger(value.quantity)
    && Number.isInteger(value.maxQuantity)
    && ['AVAILABLE', 'OUT_OF_STOCK', 'QUANTITY_EXCEEDED', 'UNAVAILABLE'].includes(String(value.status));
}
function mapCartError(error: unknown, mutation: boolean): CartUiError {
  if (isCartUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError(mutation);
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) {
    return mutation
      ? { kind: 'network', message: 'We could not confirm the cart change. Reload your cart before trying again.', uncertainMutation: true }
      : { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
  }
  const code = error.response.data?.code;
  const message = typeof error.response.data?.message === 'string' ? error.response.data.message : 'Unable to complete your request. Please try again later.';
  if (error.response.status === 400) return { kind: 'validation', code, message };
  if (error.response.status === 404) return { kind: 'not-found', code, message };
  if (error.response.status === 409) return { kind: 'conflict', code, message };
  return { kind: 'service', code, message };
}
function shapeError(mutation: boolean): CartUiError {
  return mutation
    ? { kind: 'shape', message: 'We could not confirm the cart change. Reload your cart before trying again.', uncertainMutation: true }
    : { kind: 'shape', message: 'Unable to load your cart. Please try again.' };
}
function isCartUiError(value: unknown): value is CartUiError {
  return isRecord(value) && typeof value.kind === 'string' && typeof value.message === 'string';
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
