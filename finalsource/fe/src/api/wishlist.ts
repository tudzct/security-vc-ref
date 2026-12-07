import { httpClient } from './httpClient';

export interface WishlistVariantOptions {
  color: string | null;
  size: string | null;
  memory: string | null;
  storage: string | null;
}

export type WishlistItemStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';

export interface WishlistItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: WishlistVariantOptions;
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  compareAtPrice: number | null;
  status: WishlistItemStatus;
}

export interface WishlistState {
  itemCount: number;
  items: WishlistItem[];
}

export interface WishlistMutationResult {
  variantId: string;
  saved: boolean;
  itemCount: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOptions(value: unknown): value is WishlistVariantOptions {
  return isRecord(value) && ['color', 'size', 'memory', 'storage'].every((key) =>
    value[key] === null || (typeof value[key] === 'string' && value[key].length > 0));
}

function isWishlistItem(value: unknown): value is WishlistItem {
  return isRecord(value) && typeof value.variantId === 'string' && typeof value.productId === 'string' &&
    typeof value.slug === 'string' && typeof value.name === 'string' && isOptions(value.options) &&
    (value.imageUrl === null || typeof value.imageUrl === 'string') && value.currency === 'USD' &&
    (value.price === null || (Number.isSafeInteger(value.price) && Number(value.price) >= 0)) &&
    (value.compareAtPrice === null || (Number.isSafeInteger(value.compareAtPrice) && Number(value.compareAtPrice) >= 0)) &&
    ['IN_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE'].includes(String(value.status)) &&
    (value.status !== 'UNAVAILABLE' || (value.price === null && value.compareAtPrice === null));
}

function readEnvelope(value: unknown): Record<string, unknown> {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !isRecord(value.data)) {
    throw new Error('The wishlist response could not be confirmed.');
  }
  return value.data;
}

function parseWishlist(value: unknown): WishlistState {
  if (!isRecord(value) || !Number.isInteger(value.itemCount) || Number(value.itemCount) < 0 || Number(value.itemCount) > 50 ||
    !Array.isArray(value.items) || !value.items.every(isWishlistItem) || value.items.length !== value.itemCount ||
    new Set(value.items.map((item) => item.variantId)).size !== value.items.length) {
    throw new Error('The wishlist response could not be confirmed.');
  }
  return value as unknown as WishlistState;
}

export async function getWishlist(signal?: AbortSignal): Promise<WishlistState> {
  const response = await httpClient.get<unknown>('/v1/wishlist', { signal, withCredentials: true });
  const payload = readEnvelope(response.data);
  if (!isRecord(payload.wishlist)) throw new Error('The wishlist response could not be confirmed.');
  return parseWishlist(payload.wishlist);
}

export async function ensureWishlistMembership(variantId: string, saved: boolean): Promise<WishlistMutationResult> {
  const response = saved
    ? await httpClient.put<unknown>(`/v1/wishlist/items/${encodeURIComponent(variantId)}`, undefined, { withCredentials: true })
    : await httpClient.delete<unknown>(`/v1/wishlist/items/${encodeURIComponent(variantId)}`, { withCredentials: true });
  const payload = readEnvelope(response.data);
  if (!isRecord(payload) || payload.variantId !== variantId || payload.saved !== saved ||
    !Number.isInteger(payload.itemCount) || Number(payload.itemCount) < 0 || Number(payload.itemCount) > 50) {
    throw new Error('The wishlist change could not be confirmed.');
  }
  return payload as unknown as WishlistMutationResult;
}
