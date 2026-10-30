import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
export type ShareKind = 'SCREEN' | 'PDF';
export interface ContentShare { shareId: string; sessionId: string; ownerParticipantId: string; kind: ShareKind; status: 'ACTIVE' | 'STOPPED'; sourceReference: string; version: number; startedAt: string; stoppedAt: string | null }
export interface ShareCommand { action: 'START' | 'STOP'; kind?: ShareKind; sourceReference?: string; expectedVersion?: number }
export function validShare(value: unknown, sessionId: string): value is ContentShare {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>, uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  return row.sessionId === sessionId && typeof row.shareId === 'string' && uuid.test(row.shareId) && typeof row.ownerParticipantId === 'string' && uuid.test(row.ownerParticipantId)
    && (row.kind === 'SCREEN' || row.kind === 'PDF') && (row.status === 'ACTIVE' || row.status === 'STOPPED') && typeof row.sourceReference === 'string' && /^[0-9a-f]{64}$/.test(row.sourceReference)
    && typeof row.version === 'number' && Number.isSafeInteger(row.version) && row.version > 0 && typeof row.startedAt === 'string' && Number.isFinite(Date.parse(row.startedAt)) && (row.stoppedAt === null || typeof row.stoppedAt === 'string');
}
export async function registerContent(access: SessionAccess, pdf: File | undefined, signal: AbortSignal): Promise<string> {
  const r = await httpClient.post<ApiSuccess<{ sourceReference: string; kind: ShareKind }>>(`/adapters/content/sessions/${access.sessionId}/sources`, pdf ?? { kind: 'SCREEN' }, { signal, timeout: 15000, headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': pdf ? 'application/pdf' : 'application/json' } });
  if (r.data.success !== true || !/^[0-9a-f]{64}$/.test(r.data.data.sourceReference) || r.data.data.kind !== (pdf ? 'PDF' : 'SCREEN')) throw new Error('Content unavailable');
  return r.data.data.sourceReference;
}
export async function controlContent(access: SessionAccess, command: ShareCommand, key: string, signal: AbortSignal) {
  const r = await httpClient.post<ApiSuccess<{ share: ContentShare; sessionVersion: number }>>(`/v1/sessions/${access.sessionId}/content-share/commands`, command, { signal, timeout: 12000, headers: { Authorization: `Bearer ${access.accessToken}`, 'Idempotency-Key': key } });
  if (r.data.success !== true || !validShare(r.data.data.share, access.sessionId) || !Number.isSafeInteger(r.data.data.sessionVersion)) throw new Error('Content unavailable');
  return r.data.data;
}
export async function readPdf(access: SessionAccess, share: Pick<ContentShare, 'sourceReference'>, signal: AbortSignal): Promise<Blob> {
  const r = await httpClient.get<Blob>(`/adapters/content/sessions/${access.sessionId}/sources/${share.sourceReference}`, { signal, responseType: 'blob', timeout: 15000, headers: { Authorization: `Bearer ${access.accessToken}` } });
  const contentType = r.headers['content-type'];
  if (typeof contentType !== 'string' || contentType.split(';')[0] !== 'application/pdf' || r.data.size > 10 * 1024 * 1024 || !(await r.data.slice(0, 8).text()).startsWith('%PDF-')) throw new Error('Content unavailable');
  return r.data;
}
