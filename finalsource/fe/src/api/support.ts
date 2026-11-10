import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface SupportRequestPayload {
  readonly submissionId: string;
  readonly email: string;
  readonly subject: string;
  readonly message: string | null;
}

export interface SupportReceipt {
  readonly reference: string;
  readonly status: 'RECEIVED';
  readonly receivedAt: string;
}

export interface SafeSupportError {
  readonly outcome: 'definite' | 'uncertain';
  readonly statusCode?: number;
  readonly code: string;
  readonly message: string;
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
  readonly retryAfterSeconds?: number;
}

export async function submitSupportRequest(payload: SupportRequestPayload): Promise<ApiSuccess<{ readonly request: SupportReceipt }>> {
  const response = await httpClient.post<unknown>('/v1/support/requests', payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  const body = response.data;
  if (!isRecord(body) || body.success !== true || body.message !== 'Your support request has been recorded.' || !isRecord(body.data) || !isReceipt(body.data.request)) {
    throw new Error('MALFORMED_SUPPORT_RESPONSE');
  }
  return { success: true, message: body.message, data: { request: body.data.request } };
}

export function toSupportError(error: unknown): SafeSupportError {
  if (error instanceof Error && error.message === 'MALFORMED_SUPPORT_RESPONSE') {
    return uncertainError();
  }
  if (!axios.isAxiosError(error) || !error.response) return uncertainError();
  const body: unknown = error.response.data;
  if (!isApiError(body)) return uncertainError();
  return {
    outcome: 'definite',
    statusCode: body.statusCode,
    code: body.code ?? 'REQUEST_FAILED',
    message: body.message,
    fieldErrors: body.errors ?? {},
    ...(typeof body.retryAfterSeconds === 'number' && Number.isInteger(body.retryAfterSeconds) && body.retryAfterSeconds > 0
      ? { retryAfterSeconds: body.retryAfterSeconds }
      : {}),
  };
}

function uncertainError(): SafeSupportError {
  return {
    outcome: 'uncertain',
    code: 'RECEIPT_UNCONFIRMED',
    message: 'We could not confirm receipt. Retry this submission to check.',
    fieldErrors: {},
  };
}

function isReceipt(value: unknown): value is SupportReceipt {
  if (!isRecord(value) || typeof value.reference !== 'string' || value.reference.trim().length < 1 || value.reference.length > 100 || value.status !== 'RECEIVED' || typeof value.receivedAt !== 'string') return false;
  const timestamp = Date.parse(value.receivedAt);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value.receivedAt;
}

function isApiError(value: unknown): value is ApiError {
  return isRecord(value)
    && value.success === false
    && typeof value.statusCode === 'number'
    && typeof value.message === 'string'
    && typeof value.timestamp === 'string'
    && typeof value.path === 'string';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
