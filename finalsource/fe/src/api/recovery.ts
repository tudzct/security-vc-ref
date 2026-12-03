import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export async function requestRecovery(email: string): Promise<string> {
  const r=await httpClient.post<ApiSuccess<{status:string}>>('/v1/auth/forgot-password',{email});
  if(r.status!==202 || r.data?.success!==true || r.data.data?.status!=='REQUEST_ACCEPTED' || typeof r.data.message!=='string') throw new Error('Malformed response');
  return r.data.message;
}
export async function resetPassword(recoveryCode: string,password: string,confirmPassword: string): Promise<string> {
  const r=await httpClient.post<ApiSuccess<{status:string}>>('/v1/auth/reset-password',{recoveryCode,password,confirmPassword});
  if(r.status!==200 || r.data?.success!==true || r.data.data?.status!=='PASSWORD_RESET' || typeof r.data.message!=='string') throw new Error('Malformed response');
  return r.data.message;
}
