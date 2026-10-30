import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import type { SessionSummary } from './sessionApi';
export interface SpotlightCommand { targetParticipantId: string | null; expectedVersion: number }
export async function updateSpotlight(access: SessionAccess, command: Readonly<SpotlightCommand>, key: string, signal: AbortSignal): Promise<SessionSummary> {
  const response = await httpClient.patch<ApiSuccess<{ session: SessionSummary }>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/spotlight`, command,
    { signal, headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': 'application/json', 'Idempotency-Key': key } });
  return response.data.data.session;
}
