import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
export type Address={firstName:string;lastName:string;company:string|null;addressLine:string;countryCode:string;regionCode:string;cityCode:string;postalCode:string;email:string;phone:string};
export type Kind='billing'|'shipping';
export type Slot={revision:number;address:Address|null};
export type Slots=Record<Kind,Slot>;
export type Options={code:string;name:string;regions:{code:string;name:string;cities:{code:string;name:string}[]}[]}[];
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const address=(v:unknown):v is Address=>object(v)&&['firstName','lastName','addressLine','countryCode','regionCode','cityCode','postalCode','email','phone'].every(k=>typeof v[k]==='string')&&(v.company===null||typeof v.company==='string');
const slot=(v:unknown):v is Slot=>object(v)&&Number.isSafeInteger(v.revision)&&Number(v.revision)>=0&&(v.address===null?v.revision===0:Number(v.revision)>0&&address(v.address));
export async function readAddresses():Promise<Slots>{const r=await httpClient.get<ApiSuccess<unknown>>('/v1/account/addresses',{withCredentials:true});const d=r.data.data;if(!r.data.success||r.status!==200||!object(d)||!slot(d.billing)||!slot(d.shipping))throw new Error('Malformed addresses');return {billing:d.billing,shipping:d.shipping};}
export async function saveAddress(type:Kind,revision:number,value:Address):Promise<Slot>{const r=await httpClient.put<ApiSuccess<unknown>>(`/v1/account/addresses/${type}`,{expectedRevision:revision,address:value},{withCredentials:true});const d=r.data.data;if(!r.data.success||r.status!==200||!object(d)||d.type!==type||!slot(d)||!d.address||d.revision!==revision+1)throw new Error('Malformed address response');return {revision:d.revision,address:d.address};}
export async function addressOptions():Promise<Options>{const r=await httpClient.get<ApiSuccess<unknown>>('/v1/checkout/options');const d=r.data.data;if(!r.data.success||!object(d)||!Array.isArray(d.countries)||!d.countries.every((c:unknown)=>object(c)&&typeof c.code==='string'&&typeof c.name==='string'&&Array.isArray(c.regions)&&c.regions.every((g:unknown)=>object(g)&&typeof g.code==='string'&&typeof g.name==='string'&&Array.isArray(g.cities)&&g.cities.every((x:unknown)=>object(x)&&typeof x.code==='string'&&typeof x.name==='string'))))throw new Error('Malformed location options');return d.countries as Options;}
