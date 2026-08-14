import { isAxiosError } from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';
export interface LoginRequest { email: string; password: string }
export interface AuthUser { id: number; fullName: string; email: string }
export interface LoginData { accessToken: string; user: AuthUser }
export async function login(payload: LoginRequest): Promise<LoginData> { const response = await httpClient.post<ApiSuccess<LoginData>>('/auth/login', payload); return response.data.data; }
export function getSafeLoginError(error: unknown): string { return isAxiosError<ApiError>(error) && error.response?.status === 401 ? 'Incorrect email or password.' : 'Unable to sign in right now. Please try again.'; }
