import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface AccountOrderSummary {
  id: string;
  orderNumber: string;
  orderStatus: 'PLACED';
  fulfillmentStatus: 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';
  displayStatus: 'IN_PROGRESS' | 'COMPLETED';
  placedAt: string;
  currency: 'USD';
  total: number;
  itemCount: number;
}

export interface AccountOrderHistory {
  items: AccountOrderSummary[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  displayTimeZone: 'America/Los_Angeles';
}

function isOrder(value: unknown): value is AccountOrderSummary {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.orderNumber === 'string' && item.orderStatus === 'PLACED' &&
    ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'].includes(String(item.fulfillmentStatus)) &&
    ['IN_PROGRESS', 'COMPLETED'].includes(String(item.displayStatus)) && typeof item.placedAt === 'string' &&
    Number.isFinite(Date.parse(item.placedAt)) && item.currency === 'USD' && Number.isSafeInteger(item.total) &&
    Number(item.total) >= 0 && Number.isSafeInteger(item.itemCount) && Number(item.itemCount) > 0;
}

export async function getAccountOrders(page: number, signal?: AbortSignal): Promise<AccountOrderHistory> {
  const query = page === 1 ? '' : `?page=${encodeURIComponent(String(page))}`;
  const response = await httpClient.get<ApiSuccess<AccountOrderHistory>>(`/v1/account/orders${query}`, { signal });
  const data: unknown = response.data?.data;
  if (typeof data !== 'object' || data === null) throw new Error('Invalid order history response');
  const history = data as Record<string, unknown>;
  if (!Array.isArray(history.items) || !history.items.every(isOrder) || history.page !== page || history.pageSize !== 12 ||
      !Number.isSafeInteger(history.totalItems) || Number(history.totalItems) < 0 || !Number.isSafeInteger(history.totalPages) ||
      Number(history.totalPages) !== Math.ceil(Number(history.totalItems) / 12) || history.displayTimeZone !== 'America/Los_Angeles') {
    throw new Error('Invalid order history response');
  }
  return history as unknown as AccountOrderHistory;
}
