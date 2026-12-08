import { httpClient } from './httpClient';

export type ReviewReason = 'NOT_DELIVERED' | 'ALREADY_REVIEWED' | null;

export interface OrderReview {
  id: string;
  rating: number;
  feedback: string;
  createdAt: string;
}

export interface OrderReviewState {
  canSubmit: boolean;
  reason: ReviewReason;
  review: OrderReview | null;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validIso(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

function validReview(value: unknown): value is OrderReview {
  if (!record(value)) return false;
  return typeof value.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.id) &&
    Number.isInteger(value.rating) && Number(value.rating) >= 1 && Number(value.rating) <= 5 &&
    typeof value.feedback === 'string' && Array.from(value.feedback).length >= 1 && Array.from(value.feedback).length <= 2000 && validIso(value.createdAt);
}

function readState(value: unknown): OrderReviewState {
  if (!record(value) || value.success !== true || !record(value.data)) throw new Error('MALFORMED_ORDER_REVIEW');
  const data = value.data;
  const reason = data.reason;
  if (typeof data.canSubmit !== 'boolean' || !(reason === null || reason === 'NOT_DELIVERED' || reason === 'ALREADY_REVIEWED') ||
    !(data.review === null || validReview(data.review))) throw new Error('MALFORMED_ORDER_REVIEW');
  if (data.review !== null && (data.canSubmit || reason !== 'ALREADY_REVIEWED')) throw new Error('MALFORMED_ORDER_REVIEW');
  if (data.review === null && data.canSubmit !== (reason === null)) throw new Error('MALFORMED_ORDER_REVIEW');
  if (data.review === null && reason === 'ALREADY_REVIEWED') throw new Error('MALFORMED_ORDER_REVIEW');
  return data as unknown as OrderReviewState;
}

function readSavedReview(value: unknown): OrderReview {
  if (!record(value) || value.success !== true || !record(value.data) || !validReview(value.data.review)) {
    throw new Error('MALFORMED_ORDER_REVIEW');
  }
  return value.data.review;
}

export const orderReviewApi = {
  async getState(orderId: string, signal?: AbortSignal): Promise<OrderReviewState> {
    const response = await httpClient.get<unknown>(`/v1/account/orders/${encodeURIComponent(orderId)}/review`, { signal, withCredentials: true });
    return readState(response.data);
  },
  async create(orderId: string, payload: { rating: number; feedback: string }): Promise<OrderReview> {
    const response = await httpClient.post<unknown>(`/v1/account/orders/${encodeURIComponent(orderId)}/review`, payload, { withCredentials: true });
    return readSavedReview(response.data);
  },
};
