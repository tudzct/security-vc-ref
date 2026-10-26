import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type WishlistItemStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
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
  status: WishlistItemStatus;
}
export interface Wishlist { itemCount: number; items: WishlistItem[] }
export interface WishlistData { wishlist: Wishlist }
export interface WishlistMutationData { variantId: string; saved: boolean; itemCount: number }
export interface SafeWishlistError { statusCode?: number; code: string; message: string; fieldErrors: Record<string, string[]>; noResponse: boolean }

export async function loadWishlist(signal?: AbortSignal): Promise<ApiSuccess<WishlistData>> {
  const response = await httpClient.get<ApiSuccess<WishlistData>>('/v1/wishlist', { signal });
  if (!isWishlistData(response.data?.data)) throw new Error('Malformed wishlist response');
  return response.data;
}

export async function saveWishlistItem(variantId: string): Promise<ApiSuccess<WishlistMutationData>> {
  const response = await httpClient.put<ApiSuccess<WishlistMutationData>>(`/v1/wishlist/items/${encodeURIComponent(variantId)}`);
  return response.data;
}

export async function removeWishlistItem(variantId: string): Promise<ApiSuccess<WishlistMutationData>> {
  const response = await httpClient.delete<ApiSuccess<WishlistMutationData>>(`/v1/wishlist/items/${encodeURIComponent(variantId)}`);
  return response.data;
}

export function toSafeWishlistError(error: unknown, fallback = 'Unable to load your wishlist. Please try again.'): SafeWishlistError {
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.', fieldErrors: {}, noResponse: true };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { statusCode: error.response.status, code: 'UNEXPECTED_RESPONSE', message: fallback, fieldErrors: {}, noResponse: false };
  return { statusCode: body.statusCode, code: body.code ?? 'REQUEST_FAILED', message: body.message, fieldErrors: body.errors ?? {}, noResponse: false };
}

function isWishlistData(value: unknown): value is WishlistData {
  if (typeof value !== 'object' || value === null || !('wishlist' in value)) return false;
  const wishlist = value.wishlist;
  if (typeof wishlist !== 'object' || wishlist === null || !('itemCount' in wishlist) || !('items' in wishlist)) return false;
  const itemCount = wishlist.itemCount;
  const items = wishlist.items;
  return typeof itemCount === 'number' && Number.isInteger(itemCount) && itemCount >= 0 && itemCount <= 50 && Array.isArray(items) && itemCount === items.length;
}
