import { isAxiosError } from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface SupportRequestPayload {
  submissionId: string;
  email: string;
  subject: string;
  message: string | null;
}

export interface SupportRequestReceipt {
  reference: string;
  status: 'RECEIVED';
  receivedAt: string;
}

export interface SupportRequestResult {
  request: SupportRequestReceipt;
}

export async function submitSupportRequest(payload: SupportRequestPayload): Promise<SupportRequestResult> {
  const response = await httpClient.post<ApiSuccess<SupportRequestResult>>('/v1/support/requests', payload);
  const result = response.data;
  const request = result.data?.request;
  if (
    result.success !== true
    || result.message !== 'Your support request has been recorded.'
    || typeof request?.reference !== 'string'
    || request.reference.length === 0
    || request.status !== 'RECEIVED'
    || typeof request.receivedAt !== 'string'
    || Number.isNaN(Date.parse(request.receivedAt))
  ) {
    throw new Error('The support request response could not be confirmed.');
  }
  return result.data;
}

export function isSupportApiError(error: unknown): error is { response: { status: number; data: ApiError; headers: Record<string, unknown> } } {
  return isAxiosError<ApiError>(error) && error.response !== undefined;
}
