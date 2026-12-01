import axios from 'axios';
import type { ApiError } from '../../api/types';
export function getApiError(error:unknown):ApiError|null{
  if(axios.isAxiosError(error)&&error.response?.data&&typeof error.response.data==='object')return error.response.data as ApiError;
  return null;
}
export const pendingStorageKey='clicon.pendingRegistration';
export function readPending(){
  try{
    const value=JSON.parse(sessionStorage.getItem(pendingStorageKey)??'null') as Record<string,unknown>|null;
    if(!value||typeof value.registrationId!=='string'||typeof value.email!=='string'||typeof value.expiresAt!=='string'||typeof value.resendAvailableAt!=='string')return null;
    return {registrationId:value.registrationId,email:value.email,expiresAt:value.expiresAt,resendAvailableAt:value.resendAvailableAt};
  }catch{return null;}
}
export function savePending(value:{registrationId:string;email:string;expiresAt:string;resendAvailableAt:string}){sessionStorage.setItem(pendingStorageKey,JSON.stringify(value));}
