import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface BrowsingHistoryProduct {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly imageUrl: string;
  readonly price: number;
  readonly compareAtPrice: number | null;
  readonly currency: 'USD';
  readonly ratingAverage: number | null;
  readonly reviewCount: number;
  readonly badge: string | null;
}

export interface BrowsingHistoryEntry {
  readonly id: string;
  readonly viewDate: string;
  readonly lastViewedAt: string;
  readonly productId: string;
  readonly savedName: string;
  readonly savedImageUrl: string | null;
  readonly product: BrowsingHistoryProduct | null;
}

export interface BrowsingHistoryPage {
  readonly enabled: boolean;
  readonly revision: number;
  readonly timeZone: 'UTC';
  readonly page: number;
  readonly pageSize: 20;
  readonly totalItems: number;
  readonly hasMore: boolean;
  readonly entries: readonly BrowsingHistoryEntry[];
}

export class MalformedBrowsingHistoryResponseError extends Error {}

export async function getBrowsingHistory(
  request: { readonly q?: string; readonly date?: string; readonly page: number; readonly revision?: number },
  signal?: AbortSignal,
): Promise<ApiSuccess<BrowsingHistoryPage>> {
  const params: Record<string, string | number> = { page: request.page };
  if (request.q) params.q = request.q;
  if (request.date) params.date = request.date;
  if (request.revision !== undefined) params.revision = request.revision;
  const response = await httpClient.get<unknown>('/v1/account/browsing-history', { params, signal });
  return parseHistoryResponse(response.data, request.page);
}

export async function setBrowsingHistoryPreference(request: { readonly enabled: boolean }): Promise<ApiSuccess<{ enabled: boolean; revision: number }>> {
  const response = await httpClient.put<unknown>('/v1/account/browsing-history/preference', request);
  const envelope = parseEnvelope(response.data);
  if (!isRecord(envelope.data) || typeof envelope.data.enabled !== 'boolean' || !isNonnegativeInteger(envelope.data.revision)) throw new MalformedBrowsingHistoryResponseError();
  return { success: true, message: envelope.message, data: { enabled: envelope.data.enabled, revision: envelope.data.revision } };
}

export async function recordProductView(request: { readonly productId: string }): Promise<ApiSuccess<{ recorded: boolean }>> {
  const response = await httpClient.post<unknown>('/v1/account/browsing-history/views', request);
  const envelope = parseEnvelope(response.data);
  if (!isRecord(envelope.data) || typeof envelope.data.recorded !== 'boolean') throw new MalformedBrowsingHistoryResponseError();
  return { success: true, message: envelope.message, data: { recorded: envelope.data.recorded } };
}

function parseHistoryResponse(value: unknown, requestedPage: number): ApiSuccess<BrowsingHistoryPage> {
  const envelope = parseEnvelope(value);
  const data = envelope.data;
  if (!isRecord(data)
    || typeof data.enabled !== 'boolean'
    || !isNonnegativeInteger(data.revision)
    || data.timeZone !== 'UTC'
    || data.page !== requestedPage
    || !isPositiveInteger(data.page)
    || data.pageSize !== 20
    || !isNonnegativeInteger(data.totalItems)
    || typeof data.hasMore !== 'boolean'
    || !Array.isArray(data.entries)
    || data.entries.length > 20
    || data.hasMore !== (data.page * data.pageSize < data.totalItems)) throw new MalformedBrowsingHistoryResponseError();
  const entries = data.entries.map(parseEntry);
  if (new Set(entries.map((entry) => entry.id)).size !== entries.length) throw new MalformedBrowsingHistoryResponseError();
  return { success: true, message: envelope.message, data: { enabled: data.enabled, revision: data.revision, timeZone: 'UTC', page: data.page, pageSize: 20, totalItems: data.totalItems, hasMore: data.hasMore, entries } };
}

function parseEntry(value: unknown): BrowsingHistoryEntry {
  if (!isRecord(value)
    || !isUuid(value.id)
    || !isUtcDate(value.viewDate)
    || !isIsoTimestamp(value.lastViewedAt)
    || value.lastViewedAt.slice(0, 10) !== value.viewDate
    || !isUuid(value.productId)
    || typeof value.savedName !== 'string'
    || value.savedName.length === 0
    || !(value.savedImageUrl === null || typeof value.savedImageUrl === 'string')
    || !(value.product === null || isProduct(value.product))) throw new MalformedBrowsingHistoryResponseError();
  return { id: value.id, viewDate: value.viewDate, lastViewedAt: value.lastViewedAt, productId: value.productId, savedName: value.savedName, savedImageUrl: value.savedImageUrl, product: value.product };
}

function isProduct(value: unknown): value is BrowsingHistoryProduct {
  return isRecord(value)
    && isUuid(value.id)
    && typeof value.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)
    && typeof value.name === 'string' && value.name.length > 0
    && typeof value.imageUrl === 'string'
    && isNonnegativeInteger(value.price)
    && (value.compareAtPrice === null || isNonnegativeInteger(value.compareAtPrice))
    && value.currency === 'USD'
    && (value.ratingAverage === null || (typeof value.ratingAverage === 'number' && Number.isFinite(value.ratingAverage) && value.ratingAverage >= 0 && value.ratingAverage <= 5))
    && isNonnegativeInteger(value.reviewCount)
    && (value.badge === null || typeof value.badge === 'string');
}

function parseEnvelope(value: unknown): { readonly message: string; readonly data: unknown } {
  if (!isRecord(value) || value.success !== true || typeof value.message !== 'string' || !('data' in value)) throw new MalformedBrowsingHistoryResponseError();
  return { message: value.message, data: value.data };
}

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function isPositiveInteger(value: unknown): value is number { return typeof value === 'number' && Number.isSafeInteger(value) && value > 0; }
function isNonnegativeInteger(value: unknown): value is number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0; }
function isUuid(value: unknown): value is string { return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
function isUtcDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function isIsoTimestamp(value: unknown): value is string { return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && Number.isFinite(Date.parse(value)); }
