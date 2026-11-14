import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type ComparisonStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
export interface ComparisonItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  status: ComparisonStatus;
  ratingAverage: number | null;
  reviewCount: number | null;
  sellerName: string | null;
  brandName: string | null;
  model: string | null;
  size: string | null;
  weight: string | null;
}
export interface Comparison { itemCount: number; items: ComparisonItem[] }
export interface ComparisonMutation { variantId: string; included: boolean; itemCount: number }
export interface ComparisonUiError { kind: 'validation' | 'not-found' | 'conflict' | 'service' | 'network' | 'shape'; message: string; code?: string; uncertainMutation?: boolean }

export async function fetchComparison(signal?: AbortSignal): Promise<Comparison> {
  try {
    const response = await httpClient.get<ApiSuccess<{ comparison: Comparison }>>('/v1/comparison', { signal });
    const comparison = response.data?.data?.comparison;
    if (!isComparison(comparison)) throw shapeError(false);
    return comparison;
  } catch (error: unknown) { throw mapError(error, false); }
}

export async function setComparisonItem(variantId: string, included: boolean): Promise<ComparisonMutation> {
  try {
    const response = included
      ? await httpClient.put<ApiSuccess<ComparisonMutation>>(`/v1/comparison/items/${encodeURIComponent(variantId)}`, {})
      : await httpClient.delete<ApiSuccess<ComparisonMutation>>(`/v1/comparison/items/${encodeURIComponent(variantId)}`, { data: {} });
    const result = response.data?.data;
    if (response.data?.success !== true || !isRecord(result) || result.variantId !== variantId || result.included !== included || !Number.isInteger(result.itemCount) || Number(result.itemCount) < 0 || Number(result.itemCount) > 3) throw shapeError(true);
    return { variantId, included, itemCount: Number(result.itemCount) };
  } catch (error: unknown) { throw mapError(error, true); }
}

function isComparison(value: unknown): value is Comparison {
  if (!isRecord(value) || !Number.isInteger(value.itemCount) || !Array.isArray(value.items) || value.itemCount !== value.items.length || value.itemCount < 0 || value.itemCount > 3) return false;
  const ids = new Set<string>();
  return value.items.every((item) => {
    if (!isRecord(item) || !isRecord(item.options) || typeof item.variantId !== 'string' || ids.has(item.variantId)) return false;
    ids.add(item.variantId);
    return typeof item.productId === 'string' && typeof item.slug === 'string' && typeof item.name === 'string' && (typeof item.imageUrl === 'string' || item.imageUrl === null) && item.currency === 'USD' && (Number.isInteger(item.price) || item.price === null) && ['IN_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE'].includes(String(item.status)) && (typeof item.ratingAverage === 'number' || item.ratingAverage === null) && (Number.isInteger(item.reviewCount) || item.reviewCount === null);
  });
}
function mapError(error: unknown, mutation: boolean): ComparisonUiError {
  if (isUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError(mutation);
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) return mutation ? { kind: 'network', message: 'Unable to connect. Please check your connection and try again.', uncertainMutation: true } : { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
  const code = error.response.data?.code;
  const message = typeof error.response.data?.message === 'string' ? error.response.data.message : 'Unable to complete your request. Please try again later.';
  if (error.response.status === 400) return { kind: 'validation', code, message };
  if (error.response.status === 404) return { kind: 'not-found', code, message };
  if (error.response.status === 409) return { kind: 'conflict', code, message };
  return { kind: 'service', code, message };
}
function shapeError(mutation: boolean): ComparisonUiError { return mutation ? { kind: 'shape', message: 'Unable to connect. Please check your connection and try again.', uncertainMutation: true } : { kind: 'shape', message: 'Unable to load product comparison. Please try again.' }; }
function isUiError(value: unknown): value is ComparisonUiError { return isRecord(value) && typeof value.kind === 'string' && typeof value.message === 'string'; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
