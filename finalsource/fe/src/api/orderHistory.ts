import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type FulfillmentStatus = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';
export type OrderDisplayStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface AccountOrderSummary {
  readonly id: string;
  readonly orderNumber: string;
  readonly orderStatus: 'PLACED';
  readonly fulfillmentStatus: FulfillmentStatus;
  readonly displayStatus: OrderDisplayStatus;
  readonly placedAt: string;
  readonly currency: 'USD';
  readonly total: number;
  readonly itemCount: number;
}

export interface AccountOrderHistory {
  readonly items: readonly AccountOrderSummary[];
  readonly page: number;
  readonly pageSize: 12;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly displayTimeZone: 'America/Los_Angeles';
}

export interface OrderHistorySafeError { readonly code: string; readonly message: string; readonly statusCode?: number; readonly hasResponse: boolean }
export class MalformedOrderHistoryResponseError extends Error {}

export async function getAccountOrderHistory(page: number, signal?: AbortSignal): Promise<ApiSuccess<AccountOrderHistory>> {
  const response = await httpClient.get<unknown>('/v1/account/orders', { params: page === 1 ? undefined : { page }, signal });
  if (!isSuccess(response.data)) throw new MalformedOrderHistoryResponseError();
  return response.data;
}

export function toOrderHistoryError(error: unknown): OrderHistorySafeError {
  if (error instanceof MalformedOrderHistoryResponseError) return { code: 'MALFORMED_RESPONSE', message: 'Unable to load order history. Please try again.', hasResponse: true };
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.', hasResponse: false };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { code: 'MALFORMED_RESPONSE', message: 'Unable to load order history. Please try again.', statusCode: error.response.status, hasResponse: true };
  return { code: typeof body.code === 'string' ? body.code : 'REQUEST_FAILED', message: body.message, statusCode: error.response.status, hasResponse: true };
}

function isSuccess(value: unknown): value is ApiSuccess<AccountOrderHistory> {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !isRecord(value.data)) return false;
  const data = value.data;
  if (!Array.isArray(data.items) || !data.items.every(isOrder)) return false;
  if (!isInteger(data.page, 1) || data.pageSize !== 12 || !isInteger(data.totalItems, 0) || !isInteger(data.totalPages, 0) || data.displayTimeZone !== 'America/Los_Angeles') return false;
  if (data.items.length > 12 || data.totalPages !== Math.ceil(data.totalItems / 12)) return false;
  return data.totalItems > 0 || data.items.length === 0;
}

function isOrder(value: unknown): value is AccountOrderSummary {
  if (!isRecord(value)) return false;
  const fulfillment = value.fulfillmentStatus;
  const expectedDisplay = fulfillment === 'DELIVERED' ? 'COMPLETED' : fulfillment === 'ORDER_PLACED' || fulfillment === 'PACKAGING' || fulfillment === 'ON_THE_ROAD' ? 'IN_PROGRESS' : null;
  return typeof value.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.id)
    && typeof value.orderNumber === 'string' && value.orderNumber.length > 0
    && value.orderStatus === 'PLACED'
    && expectedDisplay !== null && value.displayStatus === expectedDisplay
    && typeof value.placedAt === 'string' && Number.isFinite(Date.parse(value.placedAt))
    && value.currency === 'USD' && isInteger(value.total, 0) && isInteger(value.itemCount, 1);
}

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function isInteger(value: unknown, minimum: number): value is number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum; }
