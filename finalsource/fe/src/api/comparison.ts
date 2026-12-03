import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export type ComparisonAvailability = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';

export interface ComparisonItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  status: ComparisonAvailability;
  ratingAverage: number | null;
  reviewCount: number | null;
  sellerName: string | null;
  brandName: string | null;
  model: string | null;
  size: string | null;
  weight: string | null;
}

export interface Comparison {
  itemCount: number;
  items: ComparisonItem[];
}

interface ComparisonPayload { comparison: Comparison }
interface ComparisonMutationPayload { variantId: string; included: boolean; itemCount: number }

export async function getComparison(signal?: AbortSignal): Promise<Comparison> {
  const response = await httpClient.get<ApiSuccess<ComparisonPayload>>('/v1/comparison', { signal });
  const comparison = response.data.data?.comparison;
  if (response.data.success !== true || !comparison || !Array.isArray(comparison.items) || comparison.itemCount !== comparison.items.length || comparison.itemCount > 3) {
    throw new Error('Unexpected comparison response');
  }
  return comparison;
}

export async function includeComparisonItem(variantId: string): Promise<ComparisonMutationPayload> {
  const response = await httpClient.put<ApiSuccess<ComparisonMutationPayload>>('/v1/comparison/items/' + encodeURIComponent(variantId));
  const result = response.data.data;
  if (response.data.success !== true || result?.variantId !== variantId || result.included !== true || result.itemCount > 3) {
    throw new Error('Unexpected comparison mutation response');
  }
  return result;
}

export async function removeComparisonItem(variantId: string): Promise<ComparisonMutationPayload> {
  const response = await httpClient.delete<ApiSuccess<ComparisonMutationPayload>>('/v1/comparison/items/' + encodeURIComponent(variantId));
  const result = response.data.data;
  if (response.data.success !== true || result?.variantId !== variantId || result.included !== false || result.itemCount > 3) {
    throw new Error('Unexpected comparison mutation response');
  }
  return result;
}
