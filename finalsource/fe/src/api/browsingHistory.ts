import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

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

export interface BrowsingHistoryPayload {
  enabled: boolean;
  revision: number;
  timeZone: 'UTC';
  page: number;
  pageSize: 20;
  totalItems: number;
  hasMore: boolean;
  entries: BrowsingHistoryEntry[];
}

export async function getBrowsingHistory(params: { q?: string; date?: string; page?: number; revision?: number }, signal?: AbortSignal) {
  return (await httpClient.get<ApiSuccess<BrowsingHistoryPayload>>('/v1/account/browsing-history', { params, signal })).data;
}

export async function setBrowsingHistoryPreference(enabled: boolean) {
  return (await httpClient.put<ApiSuccess<{ enabled: boolean; revision: number }>>('/v1/account/browsing-history/preference', { enabled })).data;
}

export async function recordProductView(productId: string) {
  return (await httpClient.post<ApiSuccess<{ recorded: boolean }>>('/v1/account/browsing-history/views', { productId })).data;
}
