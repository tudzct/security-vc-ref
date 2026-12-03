import { httpClient } from './httpClient';
import type { ApiSuccess, CurrentSession, PasswordResetResponse, RecoveryRequestResponse, RegisterResponse, ResendResponse, VerifiedUser } from './types';
export interface RegisterRequest{fullName:string;email:string;password:string;confirmPassword:string;acceptTerms:boolean}
export interface VerifyRequest{registrationId:string;code:string}
export interface ResendRequest{registrationId:string}
export interface LoginRequest{email:string;password:string}
export interface ForgotPasswordRequest{email:string}
export interface ResetPasswordRequest{recoveryCode:string;password:string;confirmPassword:string}
export interface ChangePasswordRequest{currentPassword:string;newPassword:string;confirmPassword:string}
export interface ChangePasswordResponse{requiresSignIn:true}
export const registerAccount=async(body:RegisterRequest)=> (await httpClient.post<ApiSuccess<RegisterResponse>>('/v1/auth/register',body)).data;
export const verifyAccount=async(body:VerifyRequest)=> (await httpClient.post<ApiSuccess<{user:VerifiedUser}>>('/v1/auth/verify-email',body)).data;
export const resendVerification=async(body:ResendRequest)=> (await httpClient.post<ApiSuccess<ResendResponse>>('/v1/auth/resend-verification',body)).data;
export const loginAccount=async(body:LoginRequest)=> (await httpClient.post<ApiSuccess<CurrentSession>>('/v1/auth/login',body)).data;
export const getCurrentSession=async(signal?:AbortSignal)=> (await httpClient.get<ApiSuccess<CurrentSession>>('/v1/auth/session',{signal})).data;
export const requestPasswordRecovery=async(body:ForgotPasswordRequest)=> (await httpClient.post<ApiSuccess<RecoveryRequestResponse>>('/v1/auth/forgot-password',body)).data;
export const resetAccountPassword=async(body:ResetPasswordRequest)=> (await httpClient.post<ApiSuccess<PasswordResetResponse>>('/v1/auth/reset-password',body)).data;
export const changeAccountPassword=async(body:ChangePasswordRequest)=> (await httpClient.post<ApiSuccess<ChangePasswordResponse>>('/v1/auth/change-password',body)).data;
