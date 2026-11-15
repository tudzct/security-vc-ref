import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface RegisterRequest { fullName: string; email: string; password: string; confirmPassword: string; acceptTerms: boolean }
export interface RegisterData { registrationId: string; email: string; status: 'PENDING_EMAIL_VERIFICATION'; expiresAt: string; resendAvailableAt: string }
export interface VerifyData { user: { id: string; fullName: string; email: string; status: 'ACTIVE'; emailVerified: true } }
export interface ResendData { registrationId: string; status: 'PENDING_EMAIL_VERIFICATION'; expiresAt: string; resendAvailableAt: string }
export interface UiApiError { code?: string; message: string; errors?: Record<string, string[]>; retryAfterSeconds?: number }
export interface SessionData { user: { id: string; fullName: string; email: string; status: 'ACTIVE'; emailVerified: true }; session: { expiresAt: string } }
export interface RecoveryAcceptedData { status: 'REQUEST_ACCEPTED' }
export interface PasswordResetData { status: 'PASSWORD_RESET' }
export interface ResetPasswordRequest { recoveryCode: string; password: string; confirmPassword: string }
export interface ChangePasswordRequest { currentPassword: string; newPassword: string; confirmPassword: string }
export interface ChangePasswordData { requiresSignIn: true }

export async function registerAccount(request: RegisterRequest): Promise<ApiSuccess<RegisterData>> { return (await httpClient.post<ApiSuccess<RegisterData>>('/v1/auth/register', request)).data; }
export async function verifyEmail(registrationId: string, code: string): Promise<ApiSuccess<VerifyData>> { return (await httpClient.post<ApiSuccess<VerifyData>>('/v1/auth/verify-email', { registrationId, code })).data; }
export async function resendVerification(registrationId: string): Promise<ApiSuccess<ResendData>> { return (await httpClient.post<ApiSuccess<ResendData>>('/v1/auth/resend-verification', { registrationId })).data; }
export async function signIn(email: string, password: string): Promise<ApiSuccess<SessionData>> { return (await httpClient.post<ApiSuccess<SessionData>>('/v1/auth/login', { email, password }, { headers: { 'Content-Type': 'application/json' } })).data; }
export async function getCurrentSession(signal?: AbortSignal): Promise<ApiSuccess<SessionData>> { return (await httpClient.get<ApiSuccess<SessionData>>('/v1/auth/session', { signal })).data; }
export async function requestPasswordRecovery(email: string): Promise<ApiSuccess<RecoveryAcceptedData>> { return (await httpClient.post<ApiSuccess<RecoveryAcceptedData>>('/v1/auth/forgot-password', { email }, { headers: { 'Content-Type': 'application/json' } })).data; }
export async function resetPassword(request: ResetPasswordRequest): Promise<ApiSuccess<PasswordResetData>> { return (await httpClient.post<ApiSuccess<PasswordResetData>>('/v1/auth/reset-password', request, { headers: { 'Content-Type': 'application/json' } })).data; }
export async function changePassword(request: ChangePasswordRequest): Promise<ApiSuccess<ChangePasswordData>> { return (await httpClient.post<ApiSuccess<ChangePasswordData>>('/v1/auth/change-password', request, { headers: { 'Content-Type': 'application/json' } })).data; }

export function isInconclusiveMutationError(error: unknown): boolean {
  if (!axios.isAxiosError(error) || !error.response) return true;
  const body: unknown = error.response.data;
  return !(typeof body === 'object' && body !== null && 'success' in body && body.success === false
    && 'statusCode' in body && typeof body.statusCode === 'number'
    && 'message' in body && typeof body.message === 'string');
}

export function toUiApiError(error: unknown): UiApiError & { statusCode?: number } {
  if (axios.isAxiosError<ApiError>(error) && error.response?.data) {
    const body = error.response.data;
    return { code: body.code, message: body.message, errors: body.errors, retryAfterSeconds: body.retryAfterSeconds, statusCode: body.statusCode };
  }
  if (axios.isAxiosError(error) && !error.response) return { message: 'Unable to connect. Please check your connection and try again.' };
  return { message: 'Unable to complete your request. Please try again later.' };
}
