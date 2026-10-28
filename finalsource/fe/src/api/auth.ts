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

export interface AuthenticatedSessionData extends VerificationData {
  session: { expiresAt: string };
}

export interface RecoveryRequestData {
  status: 'REQUEST_ACCEPTED';
}

export interface PasswordResetData {
  status: 'PASSWORD_RESET';
}

export interface ChangePasswordData {
  requiresSignIn: true;
}

export interface SafeApiError {
  readonly code: string;
  readonly message: string;
  readonly fieldErrors: Record<string, string[]>;
  readonly retryAfterSeconds?: number;
  readonly hasResponse: boolean;
  readonly statusCode?: number;
}

class MalformedApiResponseError extends Error {}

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

export async function signIn(email: string, password: string): Promise<ApiSuccess<AuthenticatedSessionData>> {
  const response = await httpClient.post<unknown>('/v1/auth/login', { email, password });
  return parseSessionResponse(response.data);
}

export async function getCurrentSession(): Promise<ApiSuccess<AuthenticatedSessionData>> {
  const response = await httpClient.get<unknown>('/v1/auth/session');
  return parseSessionResponse(response.data);
}

export async function requestPasswordRecovery(email: string): Promise<ApiSuccess<RecoveryRequestData>> {
  const response = await httpClient.post<unknown>('/v1/auth/forgot-password', { email });
  return parseStatusResponse(response.data, 'REQUEST_ACCEPTED');
}

export async function resetPassword(recoveryCode: string, password: string, confirmPassword: string): Promise<ApiSuccess<PasswordResetData>> {
  const response = await httpClient.post<unknown>('/v1/auth/reset-password', { recoveryCode, password, confirmPassword });
  return parseStatusResponse(response.data, 'PASSWORD_RESET');
}

export async function changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<ApiSuccess<ChangePasswordData>> {
  const response = await httpClient.post<unknown>('/v1/auth/change-password', { currentPassword, newPassword, confirmPassword });
  const value = response.data;
  if (typeof value !== 'object' || value === null || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string' || !('data' in value)) throw new MalformedApiResponseError();
  const data: unknown = value.data;
  if (typeof data !== 'object' || data === null || !('requiresSignIn' in data) || data.requiresSignIn !== true) throw new MalformedApiResponseError();
  return { success: true, message: value.message, data: { requiresSignIn: true } };
}

export function toSafeApiError(error: unknown): SafeApiError {
  if (error instanceof MalformedApiResponseError) return { code: 'MALFORMED_RESPONSE', message: 'Unable to complete your request. Please try again later.', fieldErrors: {}, hasResponse: true };
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.', fieldErrors: {}, hasResponse: false };
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') return { code: 'MALFORMED_RESPONSE', message: 'Unable to complete your request. Please try again later.', fieldErrors: {}, hasResponse: true, statusCode: error.response.status };
  return { code: typeof body.code === 'string' ? body.code : 'UNKNOWN_ERROR', message: body.message, fieldErrors: body.errors ?? {}, retryAfterSeconds: body.retryAfterSeconds, hasResponse: true, statusCode: error.response.status };
}

function parseSessionResponse(value: unknown): ApiSuccess<AuthenticatedSessionData> {
  if (typeof value !== 'object' || value === null || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string' || !('data' in value) || !isSessionData(value.data)) {
    throw new MalformedApiResponseError();
  }
  return { success: true, message: value.message, data: value.data };
}

function parseStatusResponse<T extends 'REQUEST_ACCEPTED' | 'PASSWORD_RESET'>(value: unknown, expectedStatus: T): ApiSuccess<{ status: T }> {
  if (typeof value !== 'object' || value === null || !('success' in value) || value.success !== true || !('message' in value) || typeof value.message !== 'string' || !('data' in value)) {
    throw new MalformedApiResponseError();
  }
  const data: unknown = value.data;
  if (typeof data !== 'object' || data === null || !('status' in data) || data.status !== expectedStatus) throw new MalformedApiResponseError();
  return { success: true, message: value.message, data: { status: expectedStatus } };
}

function isSessionData(value: unknown): value is AuthenticatedSessionData {
  if (typeof value !== 'object' || value === null || !('user' in value) || !('session' in value)) return false;
  const user: unknown = value.user;
  const session: unknown = value.session;
  if (typeof user !== 'object' || user === null || typeof session !== 'object' || session === null) return false;
  return 'id' in user && typeof user.id === 'string'
    && 'fullName' in user && typeof user.fullName === 'string'
    && 'email' in user && typeof user.email === 'string'
    && 'status' in user && user.status === 'ACTIVE'
    && 'emailVerified' in user && user.emailVerified === true
    && 'expiresAt' in session && typeof session.expiresAt === 'string'
    && Number.isFinite(Date.parse(session.expiresAt));
}
