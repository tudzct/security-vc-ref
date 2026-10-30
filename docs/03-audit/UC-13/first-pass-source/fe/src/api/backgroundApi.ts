import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import assets from '../components/backgrounds/catalog-assets.json';
export interface Background { backgroundId: string; name: string; assetReference: string }
export function backgroundAsset(reference: string): string {
  const asset = assets.find(item => item.assetReference === reference);
  if (!asset) throw new Error('Background image unavailable');
  return asset.url;
}
export async function listBackgrounds(access: Readonly<SessionAccess>, signal: AbortSignal): Promise<Background[]> {
  const response = await httpClient.get<ApiSuccess<{ items: Background[] }>>('/v1/virtual-backgrounds', { signal, headers: { Authorization: `Bearer ${access.accessToken}`, Accept: 'application/json' } });
  return response.data.data.items;
}
