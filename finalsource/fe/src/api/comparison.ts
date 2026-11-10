import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type ComparisonItemStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
export interface ComparisonItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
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
export interface Comparison { itemCount: number; items: ComparisonItem[] }
export interface ComparisonData { comparison: Comparison }
export interface ComparisonMutationData { variantId: string; included: boolean; itemCount: number }
export interface SafeComparisonError { statusCode?: number; code: string; message: string; fieldErrors: Record<string, string[]>; noResponse: boolean }

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const statuses: readonly ComparisonItemStatus[] = ['IN_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE'];

export async function loadComparison(signal?: AbortSignal): Promise<ApiSuccess<ComparisonData>> {
  const response = await httpClient.get<ApiSuccess<ComparisonData>>('/v1/comparison', { signal });
  if (!isComparisonData(response.data?.data)) throw new Error('Malformed comparison response');
  return response.data;
}

export async function includeComparisonItem(variantId: string): Promise<ApiSuccess<ComparisonMutationData>> {
  const response = await httpClient.put<ApiSuccess<ComparisonMutationData>>(`/v1/comparison/items/${encodeURIComponent(variantId)}`);
  if (!isMutationData(response.data?.data, variantId, true)) throw new Error('Malformed comparison mutation response');
  return response.data;
}

export async function removeComparisonItem(variantId: string): Promise<ApiSuccess<ComparisonMutationData>> {
  const response = await httpClient.delete<ApiSuccess<ComparisonMutationData>>(`/v1/comparison/items/${encodeURIComponent(variantId)}`);
  if (!isMutationData(response.data?.data, variantId, false)) throw new Error('Malformed comparison mutation response');
  return response.data;
}

export function toSafeComparisonError(error: unknown, fallback = 'Unable to load product comparison. Please try again.'): SafeComparisonError {
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.', fieldErrors: {}, noResponse: true };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { statusCode: error.response.status, code: 'UNEXPECTED_RESPONSE', message: fallback, fieldErrors: {}, noResponse: false };
  return { statusCode: body.statusCode, code: body.code ?? 'REQUEST_FAILED', message: body.message, fieldErrors: body.errors ?? {}, noResponse: false };
}

function nullableText(value: unknown): value is string | null { return value === null || (typeof value === 'string' && value.length > 0); }
function validOptions(value: unknown): value is ComparisonItem['options'] {
  if (typeof value !== 'object' || value === null) return false;
  return ['color', 'size', 'memory', 'storage'].every((key) => key in value && nullableText(value[key as keyof typeof value]));
}
function validItem(value: unknown): value is ComparisonItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<ComparisonItem>;
  if (!item.variantId || !uuidPattern.test(item.variantId) || !item.productId || !uuidPattern.test(item.productId)) return false;
  if (typeof item.slug !== 'string' || typeof item.name !== 'string' || !validOptions(item.options) || !nullableText(item.imageUrl) || item.currency !== 'USD' || !item.status || !statuses.includes(item.status)) return false;
  if (item.price !== null && (typeof item.price !== 'number' || !Number.isSafeInteger(item.price) || item.price < 0)) return false;
  if (item.ratingAverage !== null && (typeof item.ratingAverage !== 'number' || item.ratingAverage < 0 || item.ratingAverage > 5)) return false;
  if (item.reviewCount !== null && (typeof item.reviewCount !== 'number' || !Number.isSafeInteger(item.reviewCount) || item.reviewCount < 0)) return false;
  if (![item.sellerName, item.brandName, item.model, item.size, item.weight].every(nullableText)) return false;
  if (item.status === 'UNAVAILABLE' && [item.price, item.ratingAverage, item.reviewCount, item.sellerName, item.brandName, item.model, item.size, item.weight].some((entry) => entry !== null)) return false;
  if (item.status !== 'UNAVAILABLE' && item.price === null) return false;
  return true;
}
function isComparisonData(value: unknown): value is ComparisonData {
  if (typeof value !== 'object' || value === null || !('comparison' in value)) return false;
  const comparison = value.comparison;
  if (typeof comparison !== 'object' || comparison === null || !('itemCount' in comparison) || !('items' in comparison)) return false;
  const items = comparison.items;
  const itemCount = comparison.itemCount;
  return Number.isInteger(itemCount) && Number(itemCount) >= 0 && Number(itemCount) <= 3 && Array.isArray(items) && items.length === itemCount && items.every(validItem) && new Set(items.map((item) => item.variantId)).size === items.length;
}
function isMutationData(value: unknown, variantId: string, included: boolean): value is ComparisonMutationData {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Partial<ComparisonMutationData>;
  return data.variantId === variantId && data.included === included && Number.isInteger(data.itemCount) && Number(data.itemCount) >= 0 && Number(data.itemCount) <= 3;
}
