import { httpClient } from './httpClient';
import type { AccountProfileResponse, ApiSuccess } from './types';

export interface UpdateAccountProfileRequest {
  expectedRevision: number;
  fullName: string;
  displayName: string | null;
  username: string | null;
  secondaryEmail: string | null;
  phone: string | null;
  location: { countryCode: string; regionCode: string; postalCode: string } | null;
}

export const getAccountProfile = async (signal?: AbortSignal) =>
  (await httpClient.get<ApiSuccess<AccountProfileResponse>>('/v1/account/profile', { signal })).data;

export const updateAccountProfile = async (body: UpdateAccountProfileRequest) =>
  (await httpClient.put<ApiSuccess<AccountProfileResponse>>('/v1/account/profile', body)).data;
