import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export type SavedAddressType = 'billing' | 'shipping';
export interface SavedAddress { readonly firstName:string; readonly lastName:string; readonly company:string|null; readonly addressLine:string; readonly countryCode:string; readonly regionCode:string; readonly cityCode:string; readonly postalCode:string; readonly email:string; readonly phone:string }
export interface SavedAddressSlot { readonly revision:number; readonly address:SavedAddress|null }
export interface SavedAddresses { readonly billing:SavedAddressSlot; readonly shipping:SavedAddressSlot }
export class MalformedAddressResponseError extends Error {}

export async function getSavedAddresses(signal?:AbortSignal):Promise<ApiSuccess<SavedAddresses>> {
  const response=await httpClient.get<unknown>('/v1/account/addresses',{signal}); return parseRead(response.data);
}
export async function saveAccountAddress(type:SavedAddressType,expectedRevision:number,address:SavedAddress):Promise<ApiSuccess<{type:SavedAddressType;revision:number;address:SavedAddress}>> {
  const response=await httpClient.put<unknown>(`/v1/account/addresses/${type}`,{expectedRevision,address}); return parseSave(response.data,type);
}
function parseRead(value:unknown):ApiSuccess<SavedAddresses>{
  if(!record(value)||value.success!==true||typeof value.message!=='string'||!record(value.data)||!slot(value.data.billing)||!slot(value.data.shipping))throw new MalformedAddressResponseError();
  return {success:true,message:value.message,data:{billing:value.data.billing,shipping:value.data.shipping}};
}
function parseSave(value:unknown,type:SavedAddressType):ApiSuccess<{type:SavedAddressType;revision:number;address:SavedAddress}>{
  if(!record(value)||value.success!==true||typeof value.message!=='string'||!record(value.data)||value.data.type!==type||!revision(value.data.revision)||!address(value.data.address))throw new MalformedAddressResponseError();
  return {success:true,message:value.message,data:{type,revision:value.data.revision,address:value.data.address}};
}
function slot(value:unknown):value is SavedAddressSlot{return record(value)&&revision(value.revision)&&(value.address===null||address(value.address));}
function revision(value:unknown):value is number{return typeof value==='number'&&Number.isInteger(value)&&value>=0;}
function address(value:unknown):value is SavedAddress{return record(value)&&typeof value.firstName==='string'&&typeof value.lastName==='string'&&(value.company===null||typeof value.company==='string')&&typeof value.addressLine==='string'&&typeof value.countryCode==='string'&&typeof value.regionCode==='string'&&typeof value.cityCode==='string'&&typeof value.postalCode==='string'&&typeof value.email==='string'&&typeof value.phone==='string';}
function record(value:unknown):value is Record<string,unknown>{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
