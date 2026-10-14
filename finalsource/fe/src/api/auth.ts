import type { ApiSuccess } from './types';
import { httpClient } from './httpClient';
export interface LoginUser { id: number; fullName: string; email: string }
export interface LoginResult { accessToken: string; user: LoginUser }
export async function login(email: string, password: string, signal?: AbortSignal): Promise<LoginResult> {
  const response = await httpClient.post<ApiSuccess<LoginResult>>('/auth/login', { email, password }, { signal });
  return response.data.data;
}

export interface RegisterRequest { fullName: string; email: string; password: string; 'confirm Password': string }
export interface RegisterResult { token: string; user: LoginUser }
export async function register(input: RegisterRequest, signal?: AbortSignal): Promise<RegisterResult> {
  const response = await httpClient.post<ApiSuccess<RegisterResult>>('/auth/register', input, { signal });
  return response.data.data;
}
