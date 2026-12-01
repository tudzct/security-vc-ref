import { httpClient } from './httpClient';
import type { ApiSuccess, RegisterResponse, ResendResponse, VerifiedUser } from './types';
export interface RegisterRequest{fullName:string;email:string;password:string;confirmPassword:string;acceptTerms:boolean}
export interface VerifyRequest{registrationId:string;code:string}
export interface ResendRequest{registrationId:string}
export const registerAccount=async(body:RegisterRequest)=> (await httpClient.post<ApiSuccess<RegisterResponse>>('/v1/auth/register',body)).data;
export const verifyAccount=async(body:VerifyRequest)=> (await httpClient.post<ApiSuccess<{user:VerifiedUser}>>('/v1/auth/verify-email',body)).data;
export const resendVerification=async(body:ResendRequest)=> (await httpClient.post<ApiSuccess<ResendResponse>>('/v1/auth/resend-verification',body)).data;
