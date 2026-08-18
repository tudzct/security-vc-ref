import axios from 'axios';
import { httpClient } from './httpClient';
import type { AuthenticatedUser } from './auth';
import type { ApiError, ApiSuccess } from './types';

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegistrationPayload {
  token: string;
  user: AuthenticatedUser;
}

export async function register(request: RegisterRequest): Promise<RegistrationPayload> {
  const response = await httpClient.post<ApiSuccess<RegistrationPayload>>('/auth/register', request);
  return response.data.data;
}

export function getSafeRegistrationError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (error.response?.status === 409) return 'This email is already registered.';
    if (error.response?.status === 400 && error.response.data.message === 'Passwords do not match.') {
      return 'Passwords do not match.';
    }
    if (error.response?.status === 429) return 'Too many registration attempts. Please try again later.';
  }
  return 'Unable to create your account right now. Please try again.';
}
