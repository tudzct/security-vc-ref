import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthenticatedUser {
  id: number;
  fullName: string;
  email: string;
}

export interface LoginPayload {
  accessToken: string;
  user: AuthenticatedUser;
}

export async function login(request: LoginRequest, signal?: AbortSignal): Promise<LoginPayload> {
  const response = await httpClient.post<ApiSuccess<LoginPayload>>('/auth/login', request, { signal });
  return response.data.data;
}

export function getSafeLoginError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (error.response?.status === 401) return 'Incorrect email or password.';
    if (error.response?.status === 429) return 'Too many login attempts. Please try again later.';
  }
  return 'Unable to sign in right now. Please try again.';
}
