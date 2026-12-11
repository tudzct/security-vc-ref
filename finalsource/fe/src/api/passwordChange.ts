import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
export interface PasswordChangeInput { currentPassword:string; newPassword:string; confirmPassword:string }
export async function changePassword(input:PasswordChangeInput):Promise<string>{const response=await httpClient.post<ApiSuccess<{requiresSignIn:boolean}>>('/v1/auth/change-password',input,{withCredentials:true});if(response.status!==200 || response.data?.success!==true || response.data.data?.requiresSignIn!==true || response.data.message!=='Password changed successfully. Please sign in.')throw new Error('Uncertain password change response');return response.data.message;}
