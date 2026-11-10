import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface ProfileLocation {
  readonly countryCode: 'US';
  readonly regionCode: 'CA';
  readonly postalCode: string;
}

export interface AccountProfile {
  readonly id: string;
  readonly revision: number;
  readonly fullName: string;
  readonly displayName: string | null;
  readonly username: string | null;
  readonly email: string;
  readonly secondaryEmail: string | null;
  readonly phone: string | null;
  readonly location: ProfileLocation | null;
  readonly avatarUrl: string | null;
}

export interface AccountProfileData {
  readonly profile: AccountProfile;
  readonly locationOptions: readonly [{ readonly code: 'US'; readonly name: 'United States'; readonly regions: readonly [{ readonly code: 'CA'; readonly name: 'California' }] }];
}

export interface UpdateAccountProfileBody {
  readonly expectedRevision: number;
  readonly fullName: string;
  readonly displayName: string | null;
  readonly username: string | null;
  readonly secondaryEmail: string | null;
  readonly phone: string | null;
  readonly location: ProfileLocation | null;
}

export class MalformedProfileResponseError extends Error {}

export async function getAccountProfile(signal?: AbortSignal): Promise<ApiSuccess<AccountProfileData>> {
  const response = await httpClient.get<unknown>('/v1/account/profile', { signal });
  return parseProfileResponse(response.data);
}

export async function updateAccountProfile(body: UpdateAccountProfileBody): Promise<ApiSuccess<AccountProfileData>> {
  const response = await httpClient.put<unknown>('/v1/account/profile', body);
  return parseProfileResponse(response.data);
}

function parseProfileResponse(value: unknown): ApiSuccess<AccountProfileData> {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !isRecord(value.data)) throw new MalformedProfileResponseError();
  const profile = value.data.profile;
  const options = value.data.locationOptions;
  if (!isProfile(profile) || !isLocationOptions(options)) throw new MalformedProfileResponseError();
  return { success: true, message: value.message, data: { profile, locationOptions: options } };
}

function isProfile(value: unknown): value is AccountProfile {
  if (!isRecord(value)) return false;
  const nullableStringKeys = ['displayName', 'username', 'secondaryEmail', 'phone', 'avatarUrl'] as const;
  return typeof value.id === 'string'
    && typeof value.revision === 'number' && Number.isInteger(value.revision) && value.revision >= 0
    && typeof value.fullName === 'string'
    && typeof value.email === 'string'
    && nullableStringKeys.every((key) => value[key] === null || typeof value[key] === 'string')
    && (value.location === null || isLocation(value.location));
}

function isLocation(value: unknown): value is ProfileLocation {
  return isRecord(value) && value.countryCode === 'US' && value.regionCode === 'CA' && typeof value.postalCode === 'string' && /^[0-9]{5}$/.test(value.postalCode);
}

function isLocationOptions(value: unknown): value is AccountProfileData['locationOptions'] {
  if (!Array.isArray(value) || value.length !== 1 || !isRecord(value[0])) return false;
  const regions = value[0].regions;
  return value[0].code === 'US' && value[0].name === 'United States' && Array.isArray(regions) && regions.length === 1
    && isRecord(regions[0]) && regions[0].code === 'CA' && regions[0].name === 'California';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
