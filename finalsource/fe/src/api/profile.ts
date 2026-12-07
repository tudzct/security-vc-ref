import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface ProfileLocation {
  countryCode: string;
  regionCode: string;
  postalCode: string;
}

export interface LocationOption {
  code: string;
  name: string;
  regions: { code: string; name: string }[];
}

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

export interface ProfileData {
  profile: AccountProfile;
  locationOptions: LocationOption[];
}

export interface UpdateProfileRequest {
  expectedRevision: number;
  fullName: string;
  displayName: string | null;
  username: string | null;
  secondaryEmail: string | null;
  phone: string | null;
  location: ProfileLocation | null;
}

export const profileApi = {
  async get(): Promise<ApiSuccess<ProfileData>> {
    const response = await httpClient.get<ApiSuccess<ProfileData>>('/v1/account/profile', { withCredentials: true });
    return response.data;
  },
  async update(payload: UpdateProfileRequest): Promise<ApiSuccess<ProfileData>> {
    const response = await httpClient.put<ApiSuccess<ProfileData>>('/v1/account/profile', payload, { withCredentials: true });
    return response.data;
  },
};
