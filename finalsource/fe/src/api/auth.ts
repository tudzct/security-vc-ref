import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface RegisterRequest { fullName: string; email: string; password: string; confirmPassword: string; acceptTerms: boolean }
export interface RegisterData { registrationId: string; email: string; status: 'PENDING_EMAIL_VERIFICATION'; expiresAt: string; resendAvailableAt: string }
export interface VerifyData { user: { id: string; fullName: string; email: string; status: 'ACTIVE'; emailVerified: true } }
export interface ResendData { registrationId: string; status: 'PENDING_EMAIL_VERIFICATION'; expiresAt: string; resendAvailableAt: string }
export interface UiApiError { code?: string; message: string; errors?: Record<string, string[]>; retryAfterSeconds?: number }

export async function registerAccount(request: RegisterRequest): Promise<ApiSuccess<RegisterData>> { return (await httpClient.post<ApiSuccess<RegisterData>>('/v1/auth/register', request)).data; }
export async function verifyEmail(registrationId: string, code: string): Promise<ApiSuccess<VerifyData>> { return (await httpClient.post<ApiSuccess<VerifyData>>('/v1/auth/verify-email', { registrationId, code })).data; }
export async function resendVerification(registrationId: string): Promise<ApiSuccess<ResendData>> { return (await httpClient.post<ApiSuccess<ResendData>>('/v1/auth/resend-verification', { registrationId })).data; }

export function toUiApiError(error: unknown): UiApiError {
  if (axios.isAxiosError<ApiError>(error) && error.response?.data) {
    const body = error.response.data;
    return { code: body.code, message: body.message, errors: body.errors, retryAfterSeconds: body.retryAfterSeconds };
  }
  if (axios.isAxiosError(error) && !error.response) return { message: 'Unable to connect. Please check your connection and try again.' };
  return { message: 'Unable to complete your request. Please try again later.' };
}
