import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type OrderHistoryStatus = 'IN_PROGRESS' | 'COMPLETED';
export interface OrderHistoryItem {
  id: string;
  orderNumber: string;
  orderStatus: 'PLACED';
  fulfillmentStatus: 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';
  displayStatus: OrderHistoryStatus;
  placedAt: string;
  currency: 'USD';
  total: number;
  itemCount: number;
}
export interface OrderHistoryData {
  items: OrderHistoryItem[];
  page: number;
  pageSize: 12;
  totalItems: number;
  totalPages: number;
  displayTimeZone: 'America/Los_Angeles';
}
export interface OrderHistoryUiError { kind: 'unauthenticated' | 'validation' | 'network' | 'shape' | 'service'; message: string }

export async function fetchOrderHistory(page: number, signal?: AbortSignal): Promise<OrderHistoryData> {
  const response = await httpClient.get<ApiSuccess<OrderHistoryData>>('/v1/account/orders', {
    params: page === 1 ? undefined : { page }, signal,
  });
  if (!isOrderHistoryData(response.data.data, page)) throw new Error('MALFORMED_ORDER_HISTORY');
  return response.data.data;
}

export function asOrderHistoryError(error: unknown): OrderHistoryUiError {
  if (error instanceof Error && error.message === 'MALFORMED_ORDER_HISTORY') {
    return { kind: 'shape', message: 'Unable to load order history. Please try again.' };
  }
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) return { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
    const body = error.response.data;
    if (body.statusCode === 401) return { kind: 'unauthenticated', message: body.message };
    if (body.statusCode === 400) return { kind: 'validation', message: body.message };
    return { kind: 'service', message: body.message || 'Unable to load order history. Please try again.' };
  }
  return { kind: 'service', message: 'Unable to load order history. Please try again.' };
}

function isOrderHistoryData(value: unknown, requestedPage: number): value is OrderHistoryData {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Partial<OrderHistoryData>;
  return Array.isArray(data.items) && data.items.every(isOrderHistoryItem)
    && data.page === requestedPage && data.pageSize === 12
    && Number.isSafeInteger(data.totalItems) && Number(data.totalItems) >= 0
    && Number.isSafeInteger(data.totalPages) && Number(data.totalPages) >= 0
    && data.totalPages === Math.ceil(Number(data.totalItems) / 12)
    && data.displayTimeZone === 'America/Los_Angeles';
}

function isOrderHistoryItem(value: unknown): value is OrderHistoryItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<OrderHistoryItem>;
  return typeof item.id === 'string' && item.id.length > 0
    && typeof item.orderNumber === 'string' && item.orderNumber.length > 0
    && item.orderStatus === 'PLACED'
    && ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'].includes(item.fulfillmentStatus ?? '')
    && ['IN_PROGRESS', 'COMPLETED'].includes(item.displayStatus ?? '')
    && typeof item.placedAt === 'string' && Number.isFinite(Date.parse(item.placedAt))
    && item.currency === 'USD' && Number.isSafeInteger(item.total) && Number(item.total) >= 0
    && Number.isSafeInteger(item.itemCount) && Number(item.itemCount) > 0;
}
