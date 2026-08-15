import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess, LoginPayload, RegisterPayload } from './types';

export interface LoginRequest { email: string; password: string }

export async function login(request: LoginRequest): Promise<ApiSuccess<LoginPayload>> {
  const response = await httpClient.post<ApiSuccess<LoginPayload>>('/auth/login', request);
  return response.data;
}

export function getSafeLoginError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (error.response?.status === 401) return 'Incorrect email or password.';
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return 'Unable to sign in right now. Please try again.';
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  'confirm Password': string;
}

export async function register(request: RegisterRequest): Promise<ApiSuccess<RegisterPayload>> {
  const response = await httpClient.post<ApiSuccess<RegisterPayload>>('/auth/register', request);
  return response.data;
}

export function getSafeRegisterError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (error.response?.status === 409) return 'This email is already registered.';
    if (error.response?.status === 400 && error.response.data?.message === 'Passwords do not match.') {
      return 'Passwords do not match.';
    }
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return 'Unable to create your account right now. Please try again.';
}
