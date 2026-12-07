import axios from 'axios';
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
export interface SavedAddressSave { type: SavedAddressType; revision: number; address: SavedAddress }

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function isAddress(value: unknown): value is SavedAddress {
  if (!isRecord(value)) return false;
  const keys = ['firstName', 'lastName', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode', 'email', 'phone'];
  return keys.every((key) => typeof value[key] === 'string') && (value.company === null || typeof value.company === 'string');
}
function isSlot(value: unknown): value is SavedAddressSlot {
  return isRecord(value) && typeof value.revision === 'number' && Number.isSafeInteger(value.revision) && value.revision >= 0 && (value.address === null || isAddress(value.address));
}
function readData(value: unknown): Record<string, unknown> {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !isRecord(value.data)) throw new Error('MALFORMED_SAVED_ADDRESS');
  return value.data;
}
function readSavedAddresses(value: unknown): ApiSuccess<SavedAddresses> {
  const data = readData(value);
  if (!isSlot(data.billing) || !isSlot(data.shipping)) throw new Error('MALFORMED_SAVED_ADDRESS');
  return { success: true, message: String((value as Record<string, unknown>).message), data: { billing: data.billing, shipping: data.shipping } };
}
function readSavedAddress(value: unknown): ApiSuccess<SavedAddressSave> {
  const data = readData(value);
  if (!['billing', 'shipping'].includes(String(data.type)) || typeof data.revision !== 'number' || !Number.isSafeInteger(data.revision) || data.revision < 1 || !isAddress(data.address)) throw new Error('MALFORMED_SAVED_ADDRESS');
  return { success: true, message: String((value as Record<string, unknown>).message), data: data as unknown as SavedAddressSave };
}

export const savedAddressApi = {
  async get(signal?: AbortSignal): Promise<ApiSuccess<SavedAddresses>> {
    const response = await httpClient.get<unknown>('/v1/account/addresses', { signal, withCredentials: true });
    return readSavedAddresses(response.data);
  },
  async save(type: SavedAddressType, expectedRevision: number, address: SavedAddress): Promise<ApiSuccess<SavedAddressSave>> {
    const response = await httpClient.put<unknown>(`/v1/account/addresses/${type}`, { expectedRevision, address }, { withCredentials: true });
    return readSavedAddress(response.data);
  },
};

export function savedAddressError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 400) return 'Please correct the highlighted fields.';
    if (error.response?.status === 401) return 'You must sign in to continue.';
    if (error.response?.status === 409) return 'This address changed elsewhere. Reload it before saving again.';
    if (error.response?.status === 422) return 'This location is outside the supported address area.';
    if (error.response?.status === 503) return 'Saved addresses are temporarily unavailable. Please try again later.';
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return error instanceof Error && error.message === 'MALFORMED_SAVED_ADDRESS'
    ? 'Unable to load saved addresses. Please try again.'
    : 'Unable to complete your request. Please try again later.';
}
