import { httpClient } from './httpClient';

export interface ComparisonVariantOptions {
  color: string | null;
  size: string | null;
  memory: string | null;
  storage: string | null;
}

export type ComparisonItemStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';

export interface ComparisonItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: ComparisonVariantOptions;
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  status: ComparisonItemStatus;
  ratingAverage: number | null;
  reviewCount: number | null;
  sellerName: string | null;
  brandName: string | null;
  model: string | null;
  size: string | null;
  weight: string | null;
}

export interface ComparisonState {
  itemCount: number;
  items: ComparisonItem[];
}

export interface ComparisonMutationResult {
  variantId: string;
  included: boolean;
  itemCount: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNullableText(value: unknown): value is string | null {
  return value === null || (typeof value === 'string' && value.length > 0);
}

function isOptions(value: unknown): value is ComparisonVariantOptions {
  return isRecord(value) && ['color', 'size', 'memory', 'storage'].every((key) => isNullableText(value[key]));
}

function isComparisonItem(value: unknown): value is ComparisonItem {
  if (!isRecord(value) || !isOptions(value.options)) return false;
  const status = value.status;
  const nullableNumber = (entry: unknown): entry is number | null => entry === null || (Number.isSafeInteger(entry) && Number(entry) >= 0);
  return typeof value.variantId === 'string' && typeof value.productId === 'string' &&
    typeof value.slug === 'string' && typeof value.name === 'string' &&
    isNullableText(value.imageUrl) && value.currency === 'USD' &&
    nullableNumber(value.price) && nullableNumber(value.reviewCount) &&
    (value.ratingAverage === null || (typeof value.ratingAverage === 'number' && Number.isFinite(value.ratingAverage) && value.ratingAverage >= 0 && value.ratingAverage <= 5)) &&
    isNullableText(value.sellerName) && isNullableText(value.brandName) && isNullableText(value.model) &&
    isNullableText(value.size) && isNullableText(value.weight) &&
    ['IN_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE'].includes(String(status)) &&
    (status !== 'UNAVAILABLE' || (value.price === null && value.ratingAverage === null && value.reviewCount === null &&
      value.sellerName === null && value.brandName === null && value.model === null && value.size === null && value.weight === null));
}

function readEnvelope(value: unknown): Record<string, unknown> {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !isRecord(value.data)) {
    throw new Error('Unable to load product comparison. Please try again.');
  }
  return value.data;
}

export function parseComparisonState(value: unknown): ComparisonState {
  if (!isRecord(value) || !Number.isInteger(value.itemCount) || Number(value.itemCount) < 0 || Number(value.itemCount) > 3 ||
    !Array.isArray(value.items) || !value.items.every(isComparisonItem) || value.items.length !== value.itemCount ||
    new Set(value.items.map((item) => item.variantId)).size !== value.items.length) {
    throw new Error('Unable to load product comparison. Please try again.');
  }
  return value as unknown as ComparisonState;
}

export async function getComparison(signal?: AbortSignal): Promise<ComparisonState> {
  const response = await httpClient.get<unknown>('/v1/comparison', { signal, withCredentials: true });
  const payload = readEnvelope(response.data);
  if (!isRecord(payload.comparison)) throw new Error('Unable to load product comparison. Please try again.');
  return parseComparisonState(payload.comparison);
}

export async function ensureComparisonMembership(variantId: string, included: boolean): Promise<ComparisonMutationResult> {
  const response = included
    ? await httpClient.put<unknown>(`/v1/comparison/items/${encodeURIComponent(variantId)}`, undefined, { withCredentials: true })
    : await httpClient.delete<unknown>(`/v1/comparison/items/${encodeURIComponent(variantId)}`, { withCredentials: true });
  const payload = readEnvelope(response.data);
  if (payload.variantId !== variantId || payload.included !== included || !Number.isInteger(payload.itemCount) ||
    Number(payload.itemCount) < 0 || Number(payload.itemCount) > 3) {
    throw new Error('The comparison change could not be confirmed.');
  }
  return payload as unknown as ComparisonMutationResult;
}
