import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';

export interface ViewerSession {
  sessionId: string;
  participantId: string;
  viewerRole: 'VIEWER' | 'STAGE_PARTICIPANT';
  streamStatus: 'READY' | 'STARTING' | 'LIVE' | 'ENDED';
  streamVersion: number;
  sessionVersion: number;
  canPlayMedia: boolean;
  canPublishMedia: boolean;
  initialAudioMuted: true;
}

function validViewer(value: unknown, sessionId: string): value is ViewerSession {
  if (!value || typeof value !== 'object') return false;
  const r = value as Record<string, unknown>;
  const fields = ['sessionId', 'participantId', 'viewerRole', 'streamStatus', 'streamVersion', 'sessionVersion', 'canPlayMedia', 'canPublishMedia', 'initialAudioMuted'];
  return Object.keys(r).length === fields.length && fields.every(key => Object.hasOwn(r, key))
    && r.sessionId === sessionId && typeof r.participantId === 'string'
    && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(r.participantId)
    && (r.viewerRole === 'VIEWER' || r.viewerRole === 'STAGE_PARTICIPANT')
    && ['READY', 'STARTING', 'LIVE', 'ENDED'].includes(String(r.streamStatus))
    && typeof r.streamVersion === 'number' && Number.isSafeInteger(r.streamVersion) && r.streamVersion > 0
    && typeof r.sessionVersion === 'number' && Number.isSafeInteger(r.sessionVersion) && r.sessionVersion > 0
    && r.canPlayMedia === (r.streamStatus === 'LIVE')
    && r.canPublishMedia === (r.streamStatus === 'LIVE' && r.viewerRole === 'STAGE_PARTICIPANT') && r.initialAudioMuted === true;
}

export async function readViewerSession(access: SessionAccess, signal: AbortSignal): Promise<ViewerSession> {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(access.sessionId)) throw new Error('Session unavailable');
  const response = await httpClient.get<ApiSuccess<unknown>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/live-stream/view`, {
    signal, timeout: 8000, headers: { Authorization: `Bearer ${access.accessToken}`, Accept: 'application/json' },
  });
  if (response.data.success !== true || !validViewer(response.data.data, access.sessionId)) throw new Error('Session unavailable');
  return response.data.data;
}
