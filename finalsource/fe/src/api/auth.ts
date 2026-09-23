import axios from 'axios';
import { httpClient } from './httpClient';

export type PendingRegistration={registrationId:string;email:string;expiresAt:string;resendAvailableAt:string};
type ApiSuccess<T>={success:true;message:string;data:T};
type RegisterResult=PendingRegistration&{status:'PENDING_EMAIL_VERIFICATION'};
type VerifyResult={user:{id:string;fullName:string;email:string;status:'ACTIVE';emailVerified:true}};
type ResendResult={registrationId:string;status:'PENDING_EMAIL_VERIFICATION';expiresAt:string;resendAvailableAt:string};
type RecoveryAccepted={status:'REQUEST_ACCEPTED'};
type PasswordReset={status:'PASSWORD_RESET'};
export type AuthenticatedUser={id:string;fullName:string;email:string;status:'ACTIVE';emailVerified:true};
export type AuthSession={expiresAt:string};
export type SessionResult={user:AuthenticatedUser;session:AuthSession};
export type UiApiError={kind:'network'|'unexpected'|'server';message:string;code?:string;errors?:Record<string,string[]>;retryAfterSeconds?:number};

export const authApi={
  register:(body:{fullName:string;email:string;password:string;confirmPassword:string;acceptTerms:boolean})=>httpClient.post<ApiSuccess<RegisterResult>>('/v1/auth/register',body),
  verify:(body:{registrationId:string;code:string})=>httpClient.post<ApiSuccess<VerifyResult>>('/v1/auth/verify-email',body),
  resend:(body:{registrationId:string})=>httpClient.post<ApiSuccess<ResendResult>>('/v1/auth/resend-verification',body),
  login:(body:{email:string;password:string})=>httpClient.post<ApiSuccess<SessionResult>>('/v1/auth/login',body),
  session:(signal?:AbortSignal)=>httpClient.get<ApiSuccess<SessionResult>>('/v1/auth/session',{signal}),
  forgotPassword:(body:{email:string})=>httpClient.post<ApiSuccess<RecoveryAccepted>>('/v1/auth/forgot-password',body),
  resetPassword:(body:{recoveryCode:string;password:string;confirmPassword:string})=>httpClient.post<ApiSuccess<PasswordReset>>('/v1/auth/reset-password',body),
};

export function toUiApiError(error:unknown):UiApiError{
  if(!axios.isAxiosError(error)||!error.response)return{kind:'network',message:'Unable to connect. Please check your connection and try again.'};
  const value:unknown=error.response.data;
  if(typeof value!=='object'||value===null||!('success'in value)||value.success!==false||!('message'in value)||typeof value.message!=='string')return{kind:'unexpected',message:'Unable to complete your request. Please try again later.'};
  const source=value as Record<string,unknown>;const result:UiApiError={kind:'server',message:value.message};
  if(typeof source.code==='string')result.code=source.code;
  if(typeof source.retryAfterSeconds==='number'&&Number.isInteger(source.retryAfterSeconds)&&source.retryAfterSeconds>0)result.retryAfterSeconds=source.retryAfterSeconds;
  if(source.errors&&typeof source.errors==='object'&&!Array.isArray(source.errors))result.errors=source.errors as Record<string,string[]>;
  return result;
}
