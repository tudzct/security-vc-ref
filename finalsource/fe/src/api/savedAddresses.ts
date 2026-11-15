import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export type SavedAddressType = 'billing' | 'shipping';

export interface SavedAddress {
  firstName: string;
  lastName: string;
  company: string | null;
  addressLine: string;
  countryCode: string;
  regionCode: string;
  cityCode: string;
  postalCode: string;
  email: string;
  phone: string;
}

export interface SavedAddressSlot { revision: number; address: SavedAddress | null }
export interface SavedAddresses { billing: SavedAddressSlot; shipping: SavedAddressSlot }
export interface SaveAddressRequest { expectedRevision: number; address: SavedAddress }
export interface SavedAddressResult { type: SavedAddressType; revision: number; address: SavedAddress }

export async function getSavedAddresses(signal?: AbortSignal): Promise<SavedAddresses> {
  const response = await httpClient.get<ApiSuccess<SavedAddresses>>('/v1/account/addresses', { signal });
  if (!isEnvelope(response.data) || !isSlot(response.data.data.billing) || !isSlot(response.data.data.shipping)) {
    throw new Error('MALFORMED_SAVED_ADDRESSES');
  }
  return response.data.data;
}

export async function saveSavedAddress(type: SavedAddressType, input: SaveAddressRequest): Promise<SavedAddressResult> {
  const response = await httpClient.put<ApiSuccess<SavedAddressResult>>(`/v1/account/addresses/${type}`, input);
  const result = response.data;
  if (!isEnvelope(result) || !isRecord(result.data) || result.data.type !== type
    || !Number.isInteger(result.data.revision) || Number(result.data.revision) < 1 || !isAddress(result.data.address)) {
    throw new Error('MALFORMED_SAVED_ADDRESS');
  }
  return result.data as SavedAddressResult;
}

function isEnvelope(value: unknown): value is ApiSuccess<Record<string, unknown>> {
  return isRecord(value) && value.success === true && typeof value.message === 'string' && isRecord(value.data);
}

function isSlot(value: unknown): value is SavedAddressSlot {
  return isRecord(value) && Number.isInteger(value.revision) && Number(value.revision) >= 0
    && (value.address === null || isAddress(value.address))
    && ((value.revision === 0 && value.address === null) || (Number(value.revision) >= 1 && value.address !== null));
}

function isAddress(value: unknown): value is SavedAddress {
  if (!isRecord(value)) return false;
  return ['firstName', 'lastName', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode', 'email', 'phone']
    .every((key) => typeof value[key] === 'string')
    && (value.company === null || typeof value.company === 'string');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
