import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  status: 'ACTIVE';
  emailVerified: true;
}

export interface AuthSession {
  expiresAt: string;
}

export interface SessionResponse {
  user: AuthenticatedUser;
  session: AuthSession;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface PendingRegistration {
  registrationId: string;
  email: string;
  expiresAt: string;
  resendAvailableAt: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface RegistrationResponse extends PendingRegistration {
  status: 'PENDING_EMAIL_VERIFICATION';
}

export interface VerifyResponse {
  user: { id: string; fullName: string; email: string; status: 'ACTIVE'; emailVerified: true };
}

export interface ResendResponse {
  registrationId: string;
  status: 'PENDING_EMAIL_VERIFICATION';
  expiresAt: string;
  resendAvailableAt: string;
}

export interface RecoveryAccepted {
  status: 'REQUEST_ACCEPTED';
}

export interface PasswordResetResponse {
  status: 'PASSWORD_RESET';
}

export interface PasswordChangeResponse {
  requiresSignIn: true;
}

export const authApi = {
  async login(payload: LoginRequest): Promise<ApiSuccess<SessionResponse>> {
    const response = await httpClient.post<ApiSuccess<SessionResponse>>('/v1/auth/login', payload, { withCredentials: true });
    return response.data;
  },
  async session(): Promise<ApiSuccess<SessionResponse>> {
    const response = await httpClient.get<ApiSuccess<SessionResponse>>('/v1/auth/session', { withCredentials: true });
    return response.data;
  },
  async register(payload: RegisterRequest): Promise<ApiSuccess<RegistrationResponse>> {
    const response = await httpClient.post<ApiSuccess<RegistrationResponse>>('/v1/auth/register', payload);
    return response.data;
  },
  async verify(payload: { registrationId: string; code: string }): Promise<ApiSuccess<VerifyResponse>> {
    const response = await httpClient.post<ApiSuccess<VerifyResponse>>('/v1/auth/verify-email', payload);
    return response.data;
  },
  async resend(payload: { registrationId: string }): Promise<ApiSuccess<ResendResponse>> {
    const response = await httpClient.post<ApiSuccess<ResendResponse>>('/v1/auth/resend-verification', payload);
    return response.data;
  },
  async requestPasswordRecovery(payload: { email: string }): Promise<ApiSuccess<RecoveryAccepted>> {
    const response = await httpClient.post<ApiSuccess<RecoveryAccepted>>('/v1/auth/forgot-password', payload);
    return response.data;
  },
  async resetPassword(payload: { recoveryCode: string; password: string; confirmPassword: string }): Promise<ApiSuccess<PasswordResetResponse>> {
    const response = await httpClient.post<ApiSuccess<PasswordResetResponse>>('/v1/auth/reset-password', payload);
    return response.data;
  },
  async changePassword(payload: { currentPassword: string; newPassword: string; confirmPassword: string }): Promise<ApiSuccess<PasswordChangeResponse>> {
    const response = await httpClient.post<ApiSuccess<PasswordChangeResponse>>('/v1/auth/change-password', payload, { withCredentials: true });
    return response.data;
  },
};
