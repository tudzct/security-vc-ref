import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface PendingRegistration { registrationId: string; email: string; expiresAt: string; resendAvailableAt: string }
export interface RegistrationRequest { fullName: string; email: string; password: string; confirmPassword: string; acceptTerms: boolean }
export interface Failure { code?: string; message: string; errors?: Record<string, string[]>; retryAfterSeconds?: number }
export async function register(input: RegistrationRequest): Promise<PendingRegistration> {
  const response = await httpClient.post<ApiSuccess<PendingRegistration>>('/v1/auth/register', input);
  if (response.status !== 201 || !response.data.success || !response.data.data.registrationId) throw new Error('Malformed response');
  return response.data.data;
}
export async function verify(registrationId: string, code: string): Promise<string> {
  const response = await httpClient.post<ApiSuccess<{ user: { id: string } }>>('/v1/auth/verify-email', { registrationId, code });
  if (response.status !== 200 || !response.data.success || !response.data.data.user?.id) throw new Error('Malformed response');
  return response.data.message;
}
export async function resend(registrationId: string): Promise<ApiSuccess<PendingRegistration>> {
  const response = await httpClient.post<ApiSuccess<PendingRegistration>>('/v1/auth/resend-verification', { registrationId });
  if (response.status !== 200 || !response.data.success || !response.data.data.registrationId) throw new Error('Malformed response');
  return response.data;
}
export function failure(error: unknown): Failure {
  if (axios.isAxiosError(error) && !error.response) return { message: 'Unable to connect. Please check your connection and try again.' };
  if (axios.isAxiosError(error) && error.response && typeof error.response.data === 'object' && error.response.data !== null) {
    const data: unknown = error.response.data;
    if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') return data as Failure;
  }
  return { message: 'Unable to complete your request. Please try again later.' };
}
