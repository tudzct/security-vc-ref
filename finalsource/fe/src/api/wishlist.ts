import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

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
  status: 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
}

export interface Wishlist {
  itemCount: number;
  items: WishlistItem[];
}

interface WishlistPayload { wishlist: Wishlist }
interface WishlistMutationPayload { variantId: string; saved: boolean; itemCount: number }

export async function getWishlist(signal?: AbortSignal): Promise<Wishlist> {
  const response = await httpClient.get<ApiSuccess<WishlistPayload>>('/v1/wishlist', { signal });
  if (response.data.success !== true || !response.data.data?.wishlist || !Array.isArray(response.data.data.wishlist.items)) {
    throw new Error('Unexpected wishlist response');
  }
  return response.data.data.wishlist;
}

export async function saveWishlistItem(variantId: string): Promise<WishlistMutationPayload> {
  const response = await httpClient.put<ApiSuccess<WishlistMutationPayload>>('/v1/wishlist/items/' + encodeURIComponent(variantId));
  const result = response.data.data;
  if (response.data.success !== true || result?.variantId !== variantId || result.saved !== true) {
    throw new Error('Unexpected wishlist mutation response');
  }
  return result;
}

export async function removeWishlistItem(variantId: string): Promise<WishlistMutationPayload> {
  const response = await httpClient.delete<ApiSuccess<WishlistMutationPayload>>('/v1/wishlist/items/' + encodeURIComponent(variantId));
  const result = response.data.data;
  if (response.data.success !== true || result?.variantId !== variantId || result.saved !== false) {
    throw new Error('Unexpected wishlist mutation response');
  }
  return result;
}
