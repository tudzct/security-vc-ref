import { httpClient } from './httpClient';

export interface CartLineInput {
  variantId: string;
  quantity: number;
}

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

export interface CartState {
  revision: number;
  currency: 'USD';
  items: CartLine[];
  itemCount: number;
  totals: {
    subtotal: number | null;
    discount: 0;
    shipping: null;
    tax: null;
    estimatedTotal: number | null;
    isFinal: false;
  };
  eligibleForCheckout: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCartLine(value: unknown): value is CartLine {
  if (!isRecord(value)) return false;
  const options = value.options;
  if (!isRecord(options)) return false;
  const status = value.status;
  return typeof value.variantId === 'string' && typeof value.productId === 'string' &&
    typeof value.slug === 'string' && typeof value.name === 'string' &&
    ['color', 'size', 'memory', 'storage'].every((key) =>
      options[key] === null || typeof options[key] === 'string') &&
    (value.imageUrl === null || typeof value.imageUrl === 'string') &&
    Number.isInteger(value.quantity) && Number(value.quantity) >= 1 &&
    Number.isInteger(value.maxQuantity) && Number(value.maxQuantity) >= 0 &&
    ['AVAILABLE', 'OUT_OF_STOCK', 'QUANTITY_EXCEEDED', 'UNAVAILABLE'].includes(String(status)) &&
    (value.unitPrice === null || (Number.isSafeInteger(value.unitPrice) && Number(value.unitPrice) >= 0)) &&
    (value.compareAtPrice === null || (Number.isSafeInteger(value.compareAtPrice) && Number(value.compareAtPrice) >= 0)) &&
    (value.lineTotal === null || (Number.isSafeInteger(value.lineTotal) && Number(value.lineTotal) >= 0));
}

function parseCartState(value: unknown): CartState {
  if (!isRecord(value) || value.currency !== 'USD' || !Number.isInteger(value.revision) || Number(value.revision) < 0 ||
    !Array.isArray(value.items) || !value.items.every(isCartLine) || !Number.isInteger(value.itemCount) || Number(value.itemCount) < 0 ||
    !isRecord(value.totals) || (value.totals.subtotal !== null && !Number.isSafeInteger(value.totals.subtotal)) ||
    value.totals.discount !== 0 || value.totals.shipping !== null || value.totals.tax !== null ||
    (value.totals.estimatedTotal !== null && !Number.isSafeInteger(value.totals.estimatedTotal)) ||
    value.totals.isFinal !== false || typeof value.eligibleForCheckout !== 'boolean') {
    throw new Error('The cart response could not be confirmed.');
  }
  // Runtime checks above are the trust boundary for this untyped HTTP payload.
  return value as unknown as CartState;
}

function readCartEnvelope(value: unknown): CartState {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' ||
    !isRecord(value.data) || !isRecord(value.data.cart)) {
    throw new Error('The cart response could not be confirmed.');
  }
  return parseCartState(value.data.cart);
}

export async function getCart(signal?: AbortSignal): Promise<CartState> {
  const response = await httpClient.get<unknown>('/v1/cart', { signal, withCredentials: true });
  return readCartEnvelope(response.data);
}

export async function addCartItem(item: CartLineInput & { expectedRevision: number }): Promise<CartState> {
  const response = await httpClient.post<unknown>('/v1/cart/items', item, { withCredentials: true });
  return readCartEnvelope(response.data);
}

export async function updateCart(input: { expectedRevision: number; items: CartLineInput[] }): Promise<CartState> {
  const response = await httpClient.put<unknown>('/v1/cart', input, { withCredentials: true });
  return readCartEnvelope(response.data);
}
