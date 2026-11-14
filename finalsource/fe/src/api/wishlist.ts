import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type WishlistStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
export interface WishlistItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  compareAtPrice: number | null;
  status: WishlistStatus;
}
export interface Wishlist { itemCount: number; items: WishlistItem[] }
export interface WishlistUiError { kind: 'validation' | 'not-found' | 'conflict' | 'service' | 'network' | 'shape'; message: string; code?: string; uncertainMutation?: boolean }

export async function fetchWishlist(signal?: AbortSignal): Promise<Wishlist> {
  try {
    const response = await httpClient.get<ApiSuccess<{ wishlist: Wishlist }>>('/v1/wishlist', { signal });
    if (!isWishlist(response.data?.data?.wishlist)) throw shapeError(false);
    return response.data.data.wishlist;
  } catch (error: unknown) { throw mapError(error, false); }
}

export async function setWishlistItem(variantId: string, saved: boolean): Promise<void> {
  try {
    const response = saved
      ? await httpClient.put<ApiSuccess<{ variantId: string; saved: boolean; itemCount: number }>>(`/v1/wishlist/items/${encodeURIComponent(variantId)}`, {})
      : await httpClient.delete<ApiSuccess<{ variantId: string; saved: boolean; itemCount: number }>>(`/v1/wishlist/items/${encodeURIComponent(variantId)}`, { data: {} });
    if (response.data?.success !== true || response.data.data?.variantId !== variantId || response.data.data.saved !== saved || !Number.isInteger(response.data.data.itemCount)) throw shapeError(true);
  } catch (error: unknown) { throw mapError(error, true); }
}

function isWishlist(value: unknown): value is Wishlist {
  if (!isRecord(value) || !Number.isInteger(value.itemCount) || !Array.isArray(value.items) || value.itemCount !== value.items.length) return false;
  return value.items.every((item) => isRecord(item) && typeof item.variantId === 'string' && typeof item.productId === 'string' && typeof item.slug === 'string' && typeof item.name === 'string' && isRecord(item.options) && (typeof item.imageUrl === 'string' || item.imageUrl === null) && item.currency === 'USD' && (Number.isInteger(item.price) || item.price === null) && (Number.isInteger(item.compareAtPrice) || item.compareAtPrice === null) && ['IN_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE'].includes(String(item.status)));
}
function mapError(error: unknown, mutation: boolean): WishlistUiError {
  if (isWishlistUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError(mutation);
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) return mutation ? { kind: 'network', message: 'We could not confirm the wishlist change. Reload your wishlist before trying again.', uncertainMutation: true } : { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
  const code = error.response.data?.code;
  const message = typeof error.response.data?.message === 'string' ? error.response.data.message : 'Unable to complete your request. Please try again later.';
  if (error.response.status === 400) return { kind: 'validation', code, message };
  if (error.response.status === 404) return { kind: 'not-found', code, message };
  if (error.response.status === 409) return { kind: 'conflict', code, message };
  return { kind: 'service', code, message };
}
function shapeError(mutation: boolean): WishlistUiError { return mutation ? { kind: 'shape', message: 'We could not confirm the wishlist change. Reload your wishlist before trying again.', uncertainMutation: true } : { kind: 'shape', message: 'Unable to load your wishlist. Please try again.' }; }
function isWishlistUiError(value: unknown): value is WishlistUiError { return isRecord(value) && typeof value.kind === 'string' && typeof value.message === 'string'; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
