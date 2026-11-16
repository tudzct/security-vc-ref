import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface BrowsingHistoryProduct {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  compareAtPrice: number | null;
  currency: 'USD';
  ratingAverage: number | null;
  reviewCount: number;
  badge: string | null;
}

export interface BrowsingHistoryEntry {
  id: string;
  viewDate: string;
  lastViewedAt: string;
  productId: string;
  savedName: string;
  savedImageUrl: string | null;
  product: BrowsingHistoryProduct | null;
}

export interface BrowsingHistoryData {
  enabled: boolean;
  revision: number;
  timeZone: 'UTC';
  page: number;
  pageSize: 20;
  totalItems: number;
  hasMore: boolean;
  entries: BrowsingHistoryEntry[];
}

export interface BrowsingHistoryPreferenceData { enabled: boolean; revision: number }
export interface BrowsingHistoryRecordData { recorded: boolean }
export type BrowsingHistoryErrorKind = 'network' | 'validation' | 'unauthenticated' | 'changed' | 'not-found' | 'service' | 'shape';
export interface BrowsingHistoryUiError { kind: BrowsingHistoryErrorKind; message: string; code?: string; errors?: Record<string, string[]>; inconclusive?: boolean }

export async function fetchBrowsingHistory(
  query: { q?: string; date?: string; page?: number; revision?: number },
  signal?: AbortSignal,
): Promise<BrowsingHistoryData> {
  try {
    const response = await httpClient.get<ApiSuccess<BrowsingHistoryData>>('/v1/account/browsing-history', { params: query, signal });
    if (!isSuccess(response.data) || !isHistoryData(response.data.data)) throw shapeError();
    return response.data.data;
  } catch (error: unknown) {
    throw mapHistoryError(error);
  }
}

export async function saveBrowsingHistoryPreference(enabled: boolean): Promise<BrowsingHistoryPreferenceData> {
  try {
    const response = await httpClient.put<ApiSuccess<BrowsingHistoryPreferenceData>>('/v1/account/browsing-history/preference', { enabled });
    if (!isSuccess(response.data) || !isPreferenceData(response.data.data)) throw preferenceShapeError();
    return response.data.data;
  } catch (error: unknown) {
    throw mapHistoryError(error, true);
  }
}

export async function recordBrowsingHistoryView(productId: string, signal?: AbortSignal): Promise<BrowsingHistoryRecordData> {
  try {
    const response = await httpClient.post<ApiSuccess<BrowsingHistoryRecordData>>('/v1/account/browsing-history/views', { productId }, { signal });
    if (!isSuccess(response.data) || !isRecordData(response.data.data)) throw recordShapeError();
    return response.data.data;
  } catch (error: unknown) {
    throw mapHistoryError(error, true);
  }
}

export function isBrowsingHistoryUiError(value: unknown): value is BrowsingHistoryUiError {
  return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value;
}

function mapHistoryError(error: unknown, mutation = false): BrowsingHistoryUiError {
  if (isBrowsingHistoryUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError(mutation);
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) return { kind: 'network', message: 'Unable to connect. Please check your connection and try again.', inconclusive: mutation };
  const { statusCode, message, code, errors } = error.response.data;
  if (statusCode === 400) return { kind: 'validation', code, errors, message: message || 'Please correct the highlighted fields.' };
  if (statusCode === 401) return { kind: 'unauthenticated', code, message: message || 'You must sign in to continue.' };
  if (statusCode === 404) return { kind: 'not-found', code, message: message || 'This product is not available.' };
  if (statusCode === 409) return { kind: 'changed', code, message: message || 'Your browsing history changed. Reload to see the latest entries.' };
  return { kind: 'service', code, message: message || 'Unable to complete your request. Please try again later.' };
}

function isSuccess<T>(value: ApiSuccess<T>): value is ApiSuccess<T> {
  return value?.success === true && typeof value.message === 'string' && 'data' in value;
}

function isHistoryData(value: unknown): value is BrowsingHistoryData {
  if (!isRecord(value) || typeof value.enabled !== 'boolean' || !isSafeNonnegative(value.revision) || value.timeZone !== 'UTC'
    || !isSafePositive(value.page) || value.pageSize !== 20 || !isSafeNonnegative(value.totalItems)
    || typeof value.hasMore !== 'boolean' || !Array.isArray(value.entries)) return false;
  return value.entries.every(isHistoryEntry);
}

function isHistoryEntry(value: unknown): value is BrowsingHistoryEntry {
  if (!isRecord(value) || !isUuid(value.id) || !isDate(value.viewDate) || !isIsoInstant(value.lastViewedAt)
    || !isUuid(value.productId) || typeof value.savedName !== 'string'
    || !(value.savedImageUrl === null || typeof value.savedImageUrl === 'string')) return false;
  return value.product === null || isProduct(value.product);
}

function isProduct(value: unknown): value is BrowsingHistoryProduct {
  return isRecord(value) && isUuid(value.id) && typeof value.slug === 'string' && typeof value.name === 'string'
    && typeof value.imageUrl === 'string' && isSafeNonnegative(value.price)
    && (value.compareAtPrice === null || isSafeNonnegative(value.compareAtPrice)) && value.currency === 'USD'
    && (value.ratingAverage === null || (typeof value.ratingAverage === 'number' && value.ratingAverage >= 0 && value.ratingAverage <= 5))
    && isSafeNonnegative(value.reviewCount) && (value.badge === null || typeof value.badge === 'string');
}

function isPreferenceData(value: unknown): value is BrowsingHistoryPreferenceData {
  return isRecord(value) && typeof value.enabled === 'boolean' && isSafeNonnegative(value.revision);
}

function isRecordData(value: unknown): value is BrowsingHistoryRecordData {
  return isRecord(value) && typeof value.recorded === 'boolean';
}

function shapeError(inconclusive = false): BrowsingHistoryUiError {
  return { kind: 'shape', message: 'Unable to load browsing history. Please try again.', inconclusive };
}
function preferenceShapeError(): BrowsingHistoryUiError { return { kind: 'shape', message: 'Unable to confirm the saved preference. Reload browsing history before trying again.', inconclusive: true }; }
function recordShapeError(): BrowsingHistoryUiError { return { kind: 'shape', message: 'Unable to confirm whether this product view was saved.', inconclusive: true }; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function isSafeNonnegative(value: unknown): value is number { return Number.isSafeInteger(value) && Number(value) >= 0; }
function isSafePositive(value: unknown): value is number { return Number.isSafeInteger(value) && Number(value) > 0; }
function isUuid(value: unknown): value is string { return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
function isDate(value: unknown): value is string { return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value; }
function isIsoInstant(value: unknown): value is string { return typeof value === 'string' && !Number.isNaN(Date.parse(value)); }
