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

export interface BrowsingHistoryPage {
  enabled: boolean;
  revision: number;
  timeZone: 'UTC';
  page: number;
  pageSize: 20;
  totalItems: number;
  hasMore: boolean;
  entries: BrowsingHistoryEntry[];
}

export interface BrowsingHistoryQuery {
  q?: string;
  date?: string;
  page: number;
  revision?: number;
}

export const browsingHistoryApi = {
  async getPage(query: BrowsingHistoryQuery, signal: AbortSignal): Promise<BrowsingHistoryPage> {
    const params = new URLSearchParams();
    if (query.q) params.set('q', query.q);
    if (query.date) params.set('date', query.date);
    if (query.page > 1) {
      params.set('page', String(query.page));
      if (query.revision !== undefined) params.set('revision', String(query.revision));
    }
    const response = await httpClient.get<ApiSuccess<BrowsingHistoryPage>>('/v1/account/browsing-history', { params, signal, withCredentials: true });
    return response.data.data;
  },
  async setPreference(enabled: boolean): Promise<{ enabled: boolean; revision: number }> {
    const response = await httpClient.put<ApiSuccess<{ enabled: boolean; revision: number }>>('/v1/account/browsing-history/preference', { enabled }, { withCredentials: true });
    return response.data.data;
  },
  async recordView(productId: string): Promise<{ recorded: boolean }> {
    const response = await httpClient.post<ApiSuccess<{ recorded: boolean }>>('/v1/account/browsing-history/views', { productId }, { withCredentials: true });
    return response.data.data;
  },
};
