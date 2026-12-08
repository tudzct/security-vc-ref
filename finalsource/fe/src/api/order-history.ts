import axios from 'axios';
import { httpClient } from './httpClient';

export type DisplayStatus = 'IN_PROGRESS' | 'COMPLETED';
export interface OrderHistoryItem { id: string; orderNumber: string; orderStatus: 'PLACED'; fulfillmentStatus: 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED'; displayStatus: DisplayStatus; placedAt: string; currency: 'USD'; total: number; itemCount: number }
export interface OrderHistoryPage { items: OrderHistoryItem[]; page: number; pageSize: 12; totalItems: number; totalPages: number; displayTimeZone: 'America/Los_Angeles' }

function record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function validIso(value: unknown): value is string { return typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value; }
function validItem(value: unknown): value is OrderHistoryItem {
  if (!record(value)) return false;
  return typeof value.id === 'string' && typeof value.orderNumber === 'string' && value.orderStatus === 'PLACED' &&
    ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'].includes(String(value.fulfillmentStatus)) &&
    (value.displayStatus === 'IN_PROGRESS' || value.displayStatus === 'COMPLETED') && validIso(value.placedAt) && value.currency === 'USD' &&
    Number.isSafeInteger(value.total) && Number(value.total) >= 0 && Number.isSafeInteger(value.itemCount) && Number(value.itemCount) > 0;
}
function readPage(value: unknown): OrderHistoryPage {
  if (!record(value) || value.success !== true || !record(value.data)) throw new Error('MALFORMED_ORDER_HISTORY');
  const page = value.data;
  if (!Array.isArray(page.items) || !page.items.every(validItem) || !Number.isSafeInteger(page.page) || Number(page.page) < 1 || page.pageSize !== 12 ||
    !Number.isSafeInteger(page.totalItems) || Number(page.totalItems) < 0 || !Number.isSafeInteger(page.totalPages) || Number(page.totalPages) < 0 || page.displayTimeZone !== 'America/Los_Angeles') {
    throw new Error('MALFORMED_ORDER_HISTORY');
  }
  return page as unknown as OrderHistoryPage;
}

export const orderHistoryApi = {
  async getPage(page: number, signal: AbortSignal): Promise<OrderHistoryPage> {
    const response = await httpClient.get<unknown>('/v1/account/orders', { params: page === 1 ? undefined : { page }, signal, withCredentials: true });
    return readPage(response.data);
  },
};

export function orderHistoryError(error: unknown): string {
  if (error instanceof Error && error.message === 'MALFORMED_ORDER_HISTORY') return 'Unable to load order history. Please try again.';
  if (axios.isAxiosError(error)) {
    const body = error.response?.data;
    if (record(body) && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return 'Unable to complete your request. Please try again later.';
}
