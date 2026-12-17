import axios from 'axios';
import { httpClient } from './httpClient';
import type { CatalogProduct } from './catalog';
import type { ApiSuccess } from './types';

export type HistoryFilters = { q: string; date: string };
export type HistoryEntry = {
  id: string; viewDate: string; lastViewedAt: string; productId: string;
  savedName: string; savedImageUrl: string | null; product: CatalogProduct | null;
};
export type HistoryPage = {
  enabled: boolean; revision: number; timeZone: 'UTC'; page: number; pageSize: 20;
  totalItems: number; hasMore: boolean; entries: HistoryEntry[];
};

const route = '/v1/account/browsing-history';
export const historyChanged = 'Your browsing history changed. Reload to see the latest entries.';
const invalidResponse = 'Unable to load browsing history. Please try again.';

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function integer(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function uuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

export function validHistoryDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function product(value: unknown): value is CatalogProduct {
  return object(value) && uuid(value.id) && typeof value.slug === 'string' &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug) && typeof value.name === 'string' &&
    typeof value.imageUrl === 'string' && integer(value.price) &&
    (value.compareAtPrice === null || integer(value.compareAtPrice)) && value.currency === 'USD' &&
    (value.ratingAverage === null || (typeof value.ratingAverage === 'number' && value.ratingAverage >= 0 && value.ratingAverage <= 5)) &&
    integer(value.reviewCount) && (value.badge === null || typeof value.badge === 'string');
}

function entry(value: unknown): value is HistoryEntry {
  if (!object(value) || !uuid(value.id) || !uuid(value.productId) ||
      typeof value.viewDate !== 'string' || !validHistoryDate(value.viewDate) ||
      typeof value.lastViewedAt !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value.lastViewedAt)) {
    return false;
  }
  const time = new Date(value.lastViewedAt);
  return Number.isFinite(time.getTime()) && time.toISOString() === value.lastViewedAt &&
    value.lastViewedAt.slice(0, 10) === value.viewDate && typeof value.savedName === 'string' &&
    (value.savedImageUrl === null || typeof value.savedImageUrl === 'string') &&
    (value.product === null || (product(value.product) && value.product.id === value.productId));
}

function payload(envelope: ApiSuccess<unknown> | undefined, status: number, message: string): unknown {
  if (status !== 200 || envelope?.success !== true || envelope.message !== message) throw new Error(invalidResponse);
  return envelope.data;
}

export async function readHistory(filters: HistoryFilters, page: number, revision: number | undefined, signal: AbortSignal): Promise<HistoryPage> {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.date) params.set('date', filters.date);
  if (page > 1) {
    params.set('page', String(page));
    params.set('revision', String(revision));
  }
  const response = await httpClient.get<ApiSuccess<unknown>>(route, { params, signal, withCredentials: true });
  const data = payload(response.data, response.status, 'Browsing history retrieved.');
  if (!object(data) || typeof data.enabled !== 'boolean' || !integer(data.revision) ||
      (revision !== undefined && data.revision !== revision) || data.timeZone !== 'UTC' ||
      data.page !== page || data.pageSize !== 20 || !integer(data.totalItems) || data.totalItems > 200 ||
      data.hasMore !== (page * 20 < data.totalItems) || !Array.isArray(data.entries) ||
      data.entries.length !== Math.min(20, Math.max(0, data.totalItems - (page - 1) * 20)) || !data.entries.every(entry) ||
      new Set(data.entries.map(row => row.id)).size !== data.entries.length) {
    throw new Error(invalidResponse);
  }
  return {
    enabled: data.enabled, revision: data.revision, timeZone: 'UTC', page, pageSize: 20,
    totalItems: data.totalItems, hasMore: data.hasMore, entries: data.entries,
  };
}

export async function saveHistoryPreference(enabled: boolean, signal: AbortSignal): Promise<{ enabled: boolean; revision: number }> {
  const response = await httpClient.put<ApiSuccess<unknown>>(`${route}/preference`, { enabled }, { withCredentials: true, signal });
  const data = payload(response.data, response.status, 'Browsing history preference saved.');
  if (!object(data) || data.enabled !== enabled || !integer(data.revision)) throw new Error(invalidResponse);
  return { enabled, revision: data.revision };
}

export async function recordHistoryView(productId: string, signal: AbortSignal): Promise<void> {
  const response = await httpClient.post<ApiSuccess<unknown>>(`${route}/views`, { productId }, { withCredentials: true, signal });
  const data = payload(response.data, response.status, 'Product view processed.');
  if (!object(data) || typeof data.recorded !== 'boolean') throw new Error(invalidResponse);
}

export function historyHttpStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function historyErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return invalidResponse;
  if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  const { status, data } = error.response;
  if (status === 409) return historyChanged;
  if (status === 400) return 'Please correct the highlighted fields.';
  if (status === 503 && object(data) && data.message === 'The product catalog is temporarily unavailable. Please try again later.') {
    return data.message;
  }
  return status === 503 ? 'Browsing history is temporarily unavailable. Please try again later.' : invalidResponse;
}
