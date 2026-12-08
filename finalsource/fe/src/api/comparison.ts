import { httpClient } from './httpClient';

export type ComparisonItem = {
  variantId: string; productId: string; slug: string; name: string;
  options: Record<'color' | 'size' | 'memory' | 'storage', string | null>;
  imageUrl: string | null; currency: 'USD'; price: number | null;
  status: 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE'; ratingAverage: number | null; reviewCount: number | null;
  sellerName: string | null; brandName: string | null; model: string | null; size: string | null; weight: string | null;
};
export type Comparison = { itemCount: number; items: ComparisonItem[] };
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const uuid = (value: unknown): boolean => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const textOrNull = (value: unknown): boolean => value === null || (typeof value === 'string' && value.length > 0);
const count = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
function validItem(value: unknown): value is ComparisonItem {
  if (!record(value) || !record(value.options) || !uuid(value.variantId) || !uuid(value.productId) || typeof value.slug !== 'string' || !value.slug || typeof value.name !== 'string' || !value.name || value.currency !== 'USD') return false;
  if (!['color', 'size', 'memory', 'storage'].every((key) => record(value.options) && textOrNull(value.options[key]))) return false;
  if (!textOrNull(value.imageUrl) || !['sellerName', 'brandName', 'model', 'size', 'weight'].every((key) => textOrNull(value[key]))) return false;
  if (value.status === 'UNAVAILABLE') return ['price', 'ratingAverage', 'reviewCount', 'sellerName', 'brandName', 'model', 'size', 'weight'].every((key) => value[key] === null);
  if (value.status !== 'IN_STOCK' && value.status !== 'OUT_OF_STOCK') return false;
  return count(value.price) && count(value.reviewCount) && (value.ratingAverage === null ? value.reviewCount === 0 : typeof value.ratingAverage === 'number' && value.ratingAverage >= 0 && value.ratingAverage <= 5 && value.reviewCount > 0) && typeof value.brandName === 'string';
}
export async function readComparison(): Promise<Comparison> {
  const response: unknown = (await httpClient.get('/v1/comparison')).data;
  if (!record(response) || response.success !== true || !record(response.data) || !record(response.data.comparison)) throw new Error('Malformed comparison');
  const result = response.data.comparison;
  if (!Array.isArray(result.items) || !result.items.every(validItem) || result.items.length > 3 || result.itemCount !== result.items.length || new Set(result.items.map((item) => item.variantId)).size !== result.items.length) throw new Error('Malformed comparison');
  return { itemCount: result.items.length, items: result.items };
}
export async function changeComparison(id: string, included: boolean): Promise<void> {
  const url = `/v1/comparison/items/${encodeURIComponent(id)}`;
  const response: unknown = (included ? await httpClient.put(url) : await httpClient.delete(url)).data;
  if (!record(response) || response.success !== true || !record(response.data) || response.data.variantId !== id || response.data.included !== included || !count(response.data.itemCount) || response.data.itemCount > 3) throw new Error('Unconfirmed comparison mutation');
}
