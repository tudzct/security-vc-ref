import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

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

export type SavedAddressType = 'billing' | 'shipping';
export interface SavedAddressSlot { revision: number; address: SavedAddress | null }
export interface SavedAddresses { billing: SavedAddressSlot; shipping: SavedAddressSlot }
export interface SaveSavedAddressRequest { expectedRevision: number; address: SavedAddress }
export interface SavedAddressResult { type: SavedAddressType; revision: number; address: SavedAddress }

export async function getSavedAddresses(signal?: AbortSignal): Promise<SavedAddresses> {
  const response = (await httpClient.get<ApiSuccess<SavedAddresses>>('/v1/account/addresses', { signal })).data;
  if (response.success !== true) throw new Error('Unexpected saved-address response');
  return response.data;
}

export async function saveSavedAddress(type: SavedAddressType, body: SaveSavedAddressRequest): Promise<SavedAddressResult> {
  const response = (await httpClient.put<ApiSuccess<SavedAddressResult>>(`/v1/account/addresses/${type}`, body)).data;
  if (response.success !== true) throw new Error('Unexpected saved-address response');
  return response.data;
}
