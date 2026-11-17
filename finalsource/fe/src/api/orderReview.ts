import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError } from './types';

export interface OrderReview { id: string; rating: number; feedback: string; createdAt: string }
export interface OrderReviewState { canSubmit: boolean; reason: null | 'NOT_DELIVERED' | 'ALREADY_REVIEWED'; review: OrderReview | null }
export type ReviewFieldErrors = Record<string, string[]>;
export interface OrderReviewUiError {
  kind: 'validation' | 'unauthenticated' | 'not-found' | 'not-delivered' | 'already-reviewed' | 'unavailable' | 'network' | 'shape';
  message: string;
  fields?: ReviewFieldErrors;
}

export async function fetchOrderReview(orderId: string, signal?: AbortSignal): Promise<OrderReviewState> {
  try {
    const response = await httpClient.get<unknown>(`/v1/account/orders/${encodeURIComponent(orderId)}/review`, { signal });
    return parseReviewStateEnvelope(response.data);
  } catch (error: unknown) { throw asOrderReviewError(error); }
}

export async function submitOrderReview(orderId: string, input: { rating: number; feedback: string }, signal?: AbortSignal): Promise<OrderReview> {
  try {
    const response = await httpClient.post<unknown>(`/v1/account/orders/${encodeURIComponent(orderId)}/review`, input, { signal });
    return parseReviewResultEnvelope(response.data);
  } catch (error: unknown) { throw asOrderReviewError(error); }
}

export function asOrderReviewError(error: unknown): OrderReviewUiError {
  if (isReviewUiError(error)) return error;
  if (error instanceof Error && error.message.startsWith('MALFORMED_REVIEW_')) return { kind: 'shape', message: 'Order reviews are temporarily unavailable. Please try again later.' };
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) return { kind: 'network', message: 'The review outcome could not be confirmed. Check the saved review before trying again.' };
    const data = parseErrorEnvelope(error.response.data, error.response.status);
    if (!data) return { kind: 'shape', message: 'Order reviews are temporarily unavailable. Please try again later.' };
    const code = data.code ?? '';
    if (error.response.status === 400 && code === 'VALIDATION_ERROR') return { kind: 'validation', message: data.message, fields: validFields(data.errors) };
    if (error.response.status === 401) return { kind: 'unauthenticated', message: data.message };
    if (error.response.status === 404) return { kind: 'not-found', message: 'This order is not available.' };
    if (code === 'ORDER_NOT_DELIVERED') return { kind: 'not-delivered', message: data.message };
    if (code === 'REVIEW_ALREADY_EXISTS') return { kind: 'already-reviewed', message: data.message };
    return { kind: 'unavailable', message: data?.message || 'Order reviews are temporarily unavailable. Please try again later.' };
  }
  return { kind: 'unavailable', message: 'Order reviews are temporarily unavailable. Please try again later.' };
}

function isReviewState(value: unknown): value is OrderReviewState {
  if (!exactKeys(value, ['canSubmit', 'reason', 'review']) || typeof value.canSubmit !== 'boolean' || ![null, 'NOT_DELIVERED', 'ALREADY_REVIEWED'].includes(value.reason as null | string) || !(value.review === null || isReview(value.review))) return false;
  if (value.review) return !value.canSubmit && value.reason === 'ALREADY_REVIEWED';
  return value.canSubmit ? value.reason === null : value.reason === 'NOT_DELIVERED';
}
function parseReviewStateEnvelope(value: unknown): OrderReviewState { if (!exactKeys(value, ['success', 'message', 'data']) || value.success !== true || value.message !== 'Order review retrieved.' || !isReviewState(value.data)) throw new Error('MALFORMED_REVIEW_STATE'); return value.data; }
function parseReviewResultEnvelope(value: unknown): OrderReview { if (!exactKeys(value, ['success', 'message', 'data']) || value.success !== true || value.message !== 'Review submitted.' || !exactKeys(value.data, ['review']) || !isReview(value.data.review)) throw new Error('MALFORMED_REVIEW_RESULT'); return value.data.review; }
function isReview(value: unknown): value is OrderReview { return exactKeys(value, ['id', 'rating', 'feedback', 'createdAt']) && uuid.test(String(value.id)) && Number.isInteger(value.rating) && Number(value.rating) >= 1 && Number(value.rating) <= 5 && typeof value.feedback === 'string' && Array.from(value.feedback).length >= 1 && Array.from(value.feedback).length <= 2000 && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt)); }
function isReviewUiError(value: unknown): value is OrderReviewUiError { return record(value) && typeof value.kind === 'string' && typeof value.message === 'string'; }
function parseErrorEnvelope(value: unknown, status: number): ApiError | null {
  if (!record(value)) return null;
  const baseKeys = ['success', 'statusCode', 'code', 'message', 'timestamp', 'path'];
  const keys = Object.keys(value);
  const code = value.code; const message = value.message; const timestamp = value.timestamp; const path = value.path;
  if (!baseKeys.every((key) => key in value) || keys.some((key) => ![...baseKeys, 'errors'].includes(key)) || value.success !== false || value.statusCode !== status || typeof code !== 'string' || !knownCodes.includes(code) || typeof message !== 'string' || typeof timestamp !== 'string' || !Number.isFinite(Date.parse(timestamp)) || typeof path !== 'string' || !path.startsWith('/api/v1/account/orders/') || !path.endsWith('/review')) return null;
  const errors = code === 'VALIDATION_ERROR' ? validFields(value.errors) : undefined;
  if (code === 'VALIDATION_ERROR' ? !errors || Object.keys(errors).length === 0 : 'errors' in value) return null;
  return { success: false, statusCode: status, code, message, timestamp, path, ...(errors ? { errors } : {}) };
}
function validFields(value: unknown): ReviewFieldErrors | undefined {
  if (!record(value) || Object.keys(value).some((key) => !['rating','feedback','orderId'].includes(key))) return undefined;
  const result: ReviewFieldErrors = {};
  for (const key of ['rating','feedback','orderId'] as const) {
    if (!(key in value)) continue;
    const messages = stringList(value[key]);
    if (!messages) return undefined;
    result[key] = messages;
  }
  return result;
}
function stringList(value: unknown): string[] | null { if (!Array.isArray(value) || value.length === 0) return null; const result: string[] = []; for (const item of value) { if (typeof item !== 'string' || item.length === 0) return null; result.push(item); } return result; }
function record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function exactKeys(value: unknown, keys: readonly string[]): value is Record<string, unknown> { return record(value) && Object.keys(value).length === keys.length && keys.every((key) => key in value); }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const knownCodes = ['VALIDATION_ERROR', 'UNAUTHENTICATED', 'ORDER_NOT_FOUND', 'ORDER_NOT_DELIVERED', 'REVIEW_ALREADY_EXISTS', 'REVIEW_UNAVAILABLE', 'INTERNAL_ERROR'];
