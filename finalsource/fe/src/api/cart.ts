import { httpClient } from './httpClient';

export type CartItem = { variantId: string; productId: string; slug: string; name: string; options: Record<'color' | 'size' | 'memory' | 'storage', string | null>; imageUrl: string | null; quantity: number; maxQuantity: number; status: 'AVAILABLE' | 'OUT_OF_STOCK' | 'QUANTITY_EXCEEDED' | 'UNAVAILABLE'; unitPrice: number | null; compareAtPrice: number | null; lineTotal: number | null };
export type Cart = { revision: number; currency: 'USD'; items: CartItem[]; itemCount: number; totals: { subtotal: number | null; discount: number; shipping: null; tax: null; estimatedTotal: number | null; isFinal: false }; eligibleForCheckout: boolean };
export type CartLine = { variantId: string; quantity: number };
type Envelope = { success: boolean; data: { cart: Cart } };
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const amount = (v: unknown): boolean => v === null || (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0);
const count = (v: unknown, minimum = 0): boolean => typeof v === 'number' && Number.isSafeInteger(v) && v >= minimum;
const id = (v: unknown): boolean => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
function validItem(v: unknown): boolean {
  if (!record(v) || !record(v.options)) return false;
  if (!id(v.variantId) || !id(v.productId) || typeof v.slug !== 'string' || !v.slug || typeof v.name !== 'string' || !v.name
    || !count(v.quantity, 1) || Number(v.quantity) > 99 || !count(v.maxQuantity) || Number(v.maxQuantity) > 99) return false;
  const validStatus = v.status === 'UNAVAILABLE' ? v.maxQuantity === 0 && v.unitPrice === null && v.compareAtPrice === null && v.lineTotal === null
    : v.status === 'OUT_OF_STOCK' ? v.maxQuantity === 0 : v.status === 'QUANTITY_EXCEEDED' ? Number(v.maxQuantity) > 0 && Number(v.quantity) > Number(v.maxQuantity)
      : v.status === 'AVAILABLE' && Number(v.maxQuantity) > 0 && Number(v.quantity) <= Number(v.maxQuantity);
  return validStatus
    && ['color', 'size', 'memory', 'storage'].every((key) => record(v.options) && (v.options[key] === null || (typeof v.options[key] === 'string' && v.options[key].length > 0)))
    && (v.imageUrl === null || typeof v.imageUrl === 'string') && count(v.quantity, 1) && count(v.maxQuantity)
    && amount(v.unitPrice) && amount(v.compareAtPrice) && amount(v.lineTotal)
    && (v.status === 'UNAVAILABLE' || (typeof v.unitPrice === 'number' && v.lineTotal === v.unitPrice * Number(v.quantity)
      && (v.compareAtPrice === null || (typeof v.compareAtPrice === 'number' && v.compareAtPrice > v.unitPrice))));
}
function extract(value: Envelope): Cart {
  const cart = value?.data?.cart;
  if (!value?.success || !record(cart) || !count(cart.revision) || !count(cart.itemCount) || cart.currency !== 'USD'
    || !Array.isArray(cart.items) || !cart.items.every(validItem) || !record(cart.totals)
    || !amount(cart.totals.subtotal) || cart.totals.discount !== 0 || cart.totals.shipping !== null || cart.totals.tax !== null
    || !amount(cart.totals.estimatedTotal) || cart.totals.isFinal !== false || typeof cart.eligibleForCheckout !== 'boolean'
    || cart.items.length > 50 || new Set(cart.items.map((item) => item.variantId)).size !== cart.items.length
    || cart.itemCount !== cart.items.reduce((sum, item) => sum + item.quantity, 0)
    || cart.totals.subtotal !== (cart.items.some((item) => item.lineTotal === null) ? null : cart.items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0))
    || cart.totals.estimatedTotal !== cart.totals.subtotal
    || cart.eligibleForCheckout !== (cart.items.length > 0 && cart.items.every((item) => item.status === 'AVAILABLE'))) throw new Error('Invalid cart response');
  return cart;
}
export async function readCart(): Promise<Cart> { return extract((await httpClient.get<Envelope>('/v1/cart')).data); }
export async function addCartItem(variantId: string, quantity: number, expectedRevision: number): Promise<Cart> { return extract((await httpClient.post<Envelope>('/v1/cart/items', { variantId, quantity, expectedRevision })).data); }
export async function replaceCart(items: CartLine[], expectedRevision: number): Promise<Cart> { return extract((await httpClient.put<Envelope>('/v1/cart', { items, expectedRevision })).data); }
