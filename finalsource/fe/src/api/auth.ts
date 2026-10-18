import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface PendingRegistrationData {
  registrationId: string;
  email: string;
  status: 'PENDING_EMAIL_VERIFICATION';
  expiresAt: string;
  resendAvailableAt: string;
}

export interface VerificationData {
  user: { id: string; fullName: string; email: string; status: 'ACTIVE'; emailVerified: true };
}

export interface SafeApiError {
  readonly code: string;
  readonly message: string;
  readonly fieldErrors: Record<string, string[]>;
  readonly retryAfterSeconds?: number;
  readonly hasResponse: boolean;
}

export async function registerAccount(body: { fullName: string; email: string; password: string; confirmPassword: string; acceptTerms: boolean }): Promise<ApiSuccess<PendingRegistrationData>> {
  const response = await httpClient.post<ApiSuccess<PendingRegistrationData>>('/v1/auth/register', body);
  return response.data;
}

export async function verifyEmail(registrationId: string, code: string): Promise<ApiSuccess<VerificationData>> {
  const response = await httpClient.post<ApiSuccess<VerificationData>>('/v1/auth/verify-email', { registrationId, code });
  return response.data;
}

export async function resendVerification(registrationId: string): Promise<ApiSuccess<Omit<PendingRegistrationData, 'email'>>> {
  const response = await httpClient.post<ApiSuccess<Omit<PendingRegistrationData, 'email'>>>('/v1/auth/resend-verification', { registrationId });
  return response.data;
}

export function toSafeApiError(error: unknown): SafeApiError {
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.', fieldErrors: {}, hasResponse: false };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { code: 'MALFORMED_RESPONSE', message: 'Unable to complete your request. Please try again later.', fieldErrors: {}, hasResponse: true };
  return { code: typeof body.code === 'string' ? body.code : 'UNKNOWN_ERROR', message: body.message, fieldErrors: body.errors ?? {}, retryAfterSeconds: body.retryAfterSeconds, hasResponse: true };
}
