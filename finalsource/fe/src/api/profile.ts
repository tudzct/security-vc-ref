import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface ProfileLocation { countryCode: string; regionCode: string; postalCode: string }
export interface AccountProfile {
  id: string;
  revision: number;
  fullName: string;
  displayName: string | null;
  username: string | null;
  email: string;
  secondaryEmail: string | null;
  phone: string | null;
  location: ProfileLocation | null;
  avatarUrl: string | null;
}
export interface LocationOption { code: string; name: string; regions: Array<{ code: string; name: string }> }
export interface ProfileData { profile: AccountProfile; locationOptions: LocationOption[] }
export interface UpdateProfileRequest {
  expectedRevision: number;
  fullName: string;
  displayName: string | null;
  username: string | null;
  secondaryEmail: string | null;
  phone: string | null;
  location: ProfileLocation | null;
}

export async function getAccountProfile(signal?: AbortSignal): Promise<ApiSuccess<ProfileData>> {
  return (await httpClient.get<ApiSuccess<ProfileData>>('/v1/account/profile', { signal })).data;
}

export async function updateAccountProfile(request: UpdateProfileRequest, signal?: AbortSignal): Promise<ApiSuccess<ProfileData>> {
  return (await httpClient.put<ApiSuccess<ProfileData>>('/v1/account/profile', request, { signal })).data;
}
