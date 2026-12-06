import { httpClient } from './httpClient';

export type WishlistItem = { variantId: string; productId: string; slug: string; name: string; options: Record<'color' | 'size' | 'memory' | 'storage', string | null>; imageUrl: string | null; currency: 'USD'; price: number | null; compareAtPrice: number | null; status: 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE' };
export type Wishlist = { itemCount: number; items: WishlistItem[] };
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const uuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const amount = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const storageKey = 'clicon.wishlist.credential.v1';
async function credential(): Promise<string> {
  if (!navigator.locks || !window.crypto?.getRandomValues) throw new Error('Wishlist browser storage unavailable');
  return navigator.locks.request('clicon.wishlist.credential.v1', async () => {
    const existing = window.localStorage.getItem(storageKey);
    if (existing !== null) {
      if (!/^[a-f0-9]{64}$/.test(existing)) throw new Error('Wishlist browser storage unavailable');
      return existing;
    }
    const bytes = window.crypto.getRandomValues(new Uint8Array(32));
    const created = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    window.localStorage.setItem(storageKey, created);
    return created;
  });
}
function item(v: unknown): v is WishlistItem {
  if (!record(v) || !record(v.options) || !uuid(v.variantId) || !uuid(v.productId) || typeof v.slug !== 'string' || !v.slug || typeof v.name !== 'string' || !v.name || v.currency !== 'USD') return false;
  if (!['color', 'size', 'memory', 'storage'].every((k) => record(v.options) && (v.options[k] === null || (typeof v.options[k] === 'string' && v.options[k] !== '')))) return false;
  if (v.imageUrl !== null && typeof v.imageUrl !== 'string') return false;
  if (v.status === 'UNAVAILABLE') return v.price === null && v.compareAtPrice === null;
  return (v.status === 'IN_STOCK' || v.status === 'OUT_OF_STOCK') && amount(v.price) && (v.compareAtPrice === null || (amount(v.compareAtPrice) && v.compareAtPrice > v.price));
}
export async function readWishlist(): Promise<Wishlist> {
  const response: unknown = (await httpClient.get('/v1/wishlist', { headers: { 'X-Wishlist-Credential': await credential() } })).data;
  if (!record(response) || response.success !== true || !record(response.data) || !record(response.data.wishlist)) throw new Error('Malformed wishlist');
  const list = response.data.wishlist;
  if (!Array.isArray(list.items) || !list.items.every(item) || list.items.length > 50 || list.itemCount !== list.items.length || new Set(list.items.map((x) => x.variantId)).size !== list.items.length) throw new Error('Malformed wishlist');
  return { itemCount: list.items.length, items: list.items };
}
export async function setWishlistItem(id: string, saved: boolean): Promise<void> {
  const url = `/v1/wishlist/items/${encodeURIComponent(id)}`;
  const headers = { 'X-Wishlist-Credential': await credential() };
  const response: unknown = (saved ? await httpClient.put(url, undefined, { headers }) : await httpClient.delete(url, { headers })).data;
  if (!record(response) || response.success !== true || !record(response.data) || response.data.variantId !== id || response.data.saved !== saved || !amount(response.data.itemCount) || response.data.itemCount > 50) throw new Error('Unconfirmed wishlist mutation');
}
