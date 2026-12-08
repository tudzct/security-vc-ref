import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
export interface ProfileLocation { countryCode:string; regionCode:string; postalCode:string }
export interface Profile { id:string; revision:number; fullName:string; displayName:string|null; username:string|null; email:string; secondaryEmail:string|null; phone:string|null; location:ProfileLocation|null; avatarUrl:string|null }
export interface ProfileData { profile:Profile; locationOptions:{code:string;name:string;regions:{code:string;name:string}[]}[] }
export type ProfileUpdate=Pick<Profile,'fullName'|'displayName'|'username'|'secondaryEmail'|'phone'|'location'> & {expectedRevision:number};
function valid(value:unknown):value is ProfileData {
  if(!value || typeof value!=='object' || !('profile' in value) || !('locationOptions' in value) || !value.profile || typeof value.profile!=='object' || !Array.isArray(value.locationOptions))return false;
  const p=value.profile as Record<string,unknown>;const nullable=(v:unknown)=>v===null || typeof v==='string';const l=p.location;
  if(value.locationOptions.length!==1)return false;
  const option=value.locationOptions[0] as unknown;
  if(!option || typeof option!=='object' || !('code' in option) || !('name' in option) || !('regions' in option) || option.code!=='US' || option.name!=='United States' || !Array.isArray(option.regions) || option.regions.length!==1)return false;
  const region:unknown=option.regions[0];
  if(!region || typeof region!=='object' || !('code' in region) || !('name' in region) || region.code!=='CA' || region.name!=='California')return false;
  return typeof p.id==='string' && Number.isSafeInteger(p.revision) && Number(p.revision)>=0 && typeof p.fullName==='string' && typeof p.email==='string' && nullable(p.displayName) && nullable(p.username) && nullable(p.secondaryEmail) && nullable(p.phone) && nullable(p.avatarUrl) && (l===null || (!!l && typeof l==='object' && 'countryCode' in l && 'regionCode' in l && 'postalCode' in l && l.countryCode==='US' && l.regionCode==='CA' && typeof l.postalCode==='string' && /^[0-9]{5}$/.test(l.postalCode))) && value.locationOptions.every((o:unknown)=>!!o && typeof o==='object' && 'code' in o && 'name' in o && 'regions' in o && typeof o.code==='string' && typeof o.name==='string' && Array.isArray(o.regions) && o.regions.every((r:unknown)=>!!r && typeof r==='object' && 'code' in r && 'name' in r && typeof r.code==='string' && typeof r.name==='string'));
}
export async function getProfile():Promise<ProfileData>{const r=await httpClient.get<ApiSuccess<unknown>>('/v1/account/profile',{withCredentials:true});if(r.status!==200 || r.data?.success!==true || !valid(r.data.data))throw new Error('Malformed response');return r.data.data;}
export async function putProfile(input:ProfileUpdate):Promise<ProfileData>{const r=await httpClient.put<ApiSuccess<unknown>>('/v1/account/profile',input,{withCredentials:true});if(r.status!==200 || r.data?.success!==true || !valid(r.data.data))throw new Error('Malformed response');return r.data.data;}
