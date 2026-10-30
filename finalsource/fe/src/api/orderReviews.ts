import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type OrderReviewReason = 'NOT_DELIVERED' | 'ALREADY_REVIEWED' | null;
export interface OrderReview { readonly id: string; readonly rating: number; readonly feedback: string; readonly createdAt: string }
export interface OrderReviewState { readonly canSubmit: boolean; readonly reason: OrderReviewReason; readonly review: OrderReview | null }
export interface OrderReviewSafeError { readonly code: string; readonly message: string; readonly statusCode?: number; readonly errors?: Readonly<Record<string, readonly string[]>> }
export class MalformedOrderReviewResponseError extends Error {}

export async function getOrderReview(orderId: string, signal?: AbortSignal): Promise<ApiSuccess<OrderReviewState>> {
  const response = await httpClient.get<unknown>(path(orderId), { signal });
  if (!isStateSuccess(response.data)) throw new MalformedOrderReviewResponseError();
  return response.data;
}

export async function submitOrderReview(orderId: string, body: { readonly rating: number; readonly feedback: string }): Promise<ApiSuccess<{ readonly review: OrderReview }>> {
  const response = await httpClient.post<unknown>(path(orderId), body);
  if (!isCreateSuccess(response.data)) throw new MalformedOrderReviewResponseError();
  return response.data;
}

export function toOrderReviewError(error: unknown): OrderReviewSafeError {
  if (error instanceof MalformedOrderReviewResponseError) return { code: 'MALFORMED_RESPONSE', message: 'Unable to confirm the review result. Read the saved review before retrying.' };
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'The review result is uncertain. Read the saved review before retrying.' };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { code: 'MALFORMED_RESPONSE', message: 'Unable to confirm the review result. Read the saved review before retrying.', statusCode: error.response.status };
  return {
    code: typeof body.code === 'string' ? body.code : 'REQUEST_FAILED',
    message: body.message,
    statusCode: error.response.status,
    ...(fieldErrors(body.errors) ? { errors: body.errors } : {}),
  };
}

function path(orderId: string): string { return `/v1/account/orders/${encodeURIComponent(orderId)}/review`; }
function isStateSuccess(value: unknown): value is ApiSuccess<OrderReviewState> {
  if (!success(value) || !record(value.data)) return false;
  const data = value.data;
  if (typeof data.canSubmit !== 'boolean' || !(data.reason === null || data.reason === 'NOT_DELIVERED' || data.reason === 'ALREADY_REVIEWED')) return false;
  if (!(data.review === null || review(data.review))) return false;
  if (data.review !== null) return data.canSubmit === false && data.reason === 'ALREADY_REVIEWED';
  return data.canSubmit ? data.reason === null : data.reason === 'NOT_DELIVERED';
}
function isCreateSuccess(value: unknown): value is ApiSuccess<{ readonly review: OrderReview }> { return success(value) && record(value.data) && review(value.data.review); }
function success(value: unknown): value is ApiSuccess<unknown> { return record(value) && value.success === true && typeof value.message === 'string' && 'data' in value; }
function review(value: unknown): value is OrderReview { return record(value) && uuid(value.id) && integer(value.rating, 1, 5) && typeof value.feedback === 'string' && value.feedback === value.feedback.trim() && Array.from(value.feedback).length >= 1 && Array.from(value.feedback).length <= 2000 && date(value.createdAt); }
function fieldErrors(value: unknown): value is Record<string, string[]> { return record(value) && Object.values(value).every((entry) => Array.isArray(entry) && entry.length > 0 && entry.every((message) => typeof message === 'string')); }
function record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function uuid(value: unknown): value is string { return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
function integer(value: unknown, minimum: number, maximum: number): value is number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum && value <= maximum; }
function date(value: unknown): value is string { return typeof value === 'string' && Number.isFinite(Date.parse(value)); }
