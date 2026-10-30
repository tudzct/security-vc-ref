import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import type { MediaPreference, ViewPreference } from './sessionApi';
export interface DeviceSelection { microphoneDeviceId: string | null; cameraDeviceId: string | null; speakerDeviceId: string | null }
export interface PreferencePatch extends Partial<DeviceSelection> {
  virtualBackgroundId?: string | null; layout?: 'EQUAL_PROMINENCE' | 'SIDEBAR' | 'PRESENTER';
  focusedParticipantId?: string | null; sidePanel?: 'CHAT' | 'PARTICIPANTS' | 'SETTINGS' | null; pictureInPicture?: boolean;
}
export interface PreferenceResult { media: MediaPreference; view: ViewPreference; sessionVersion: number }
export function preferenceIntent(): string { return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join(''); }
export async function updatePreferences(access: SessionAccess, participantId: string, patch: Readonly<PreferencePatch>, key: string, signal: AbortSignal): Promise<PreferenceResult> {
  const response = await httpClient.patch<ApiSuccess<PreferenceResult>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/participants/${encodeURIComponent(participantId)}/preferences`, patch,
    { signal, headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': 'application/json', 'Idempotency-Key': key } });
  return response.data.data;
}
