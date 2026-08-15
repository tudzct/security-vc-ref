import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface LoginPayload { accessToken: string; user: { id: number; fullName: string; email: string } }
export interface LoginInput { email: string; password: string }

export async function login(input: LoginInput): Promise<LoginPayload> {
  try {
    const response = await httpClient.post<ApiSuccess<LoginPayload>>('/auth/login', input);
    return response.data.data;
  } catch (error: unknown) {
    if (axios.isAxiosError<ApiError>(error) && error.response?.status === 401) throw new Error('Incorrect email or password.');
    throw new Error('Unable to sign in. Please try again.');
  }
}
