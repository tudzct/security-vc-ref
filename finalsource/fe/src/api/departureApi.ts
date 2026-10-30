import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import type { JoinedParticipant, SessionSummary } from './sessionApi';
export interface DepartureResult {
  departure: { departureId: string; sessionId: string; participantId: string; kind: 'LEAVE' | 'END'; createdAt: string };
  session: SessionSummary; participant: JoinedParticipant;
}
export async function leaveSession(access: SessionAccess, expectedVersion: number, key: string, signal: AbortSignal): Promise<DepartureResult> {
  const response = await httpClient.post<ApiSuccess<DepartureResult>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/departure-commands`, { kind: 'LEAVE', expectedVersion }, {
    signal, headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
  });
  const data = response.data.data;
  if (data.participant.status !== 'LEFT' || data.departure.kind !== 'LEAVE' || data.session.sessionId !== access.sessionId || data.departure.participantId !== data.participant.participantId) throw new Error('Invalid departure representation');
  return data;
}

export async function endSession(access: SessionAccess, expectedVersion: number, key: string, signal: AbortSignal): Promise<DepartureResult> {
  const response = await httpClient.post<ApiSuccess<DepartureResult>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/departure-commands`, { kind: 'END', expectedVersion }, {
    signal, headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
  });
  const data = response.data.data;
  if (data.participant.status !== 'LEFT' || data.departure.kind !== 'END' || data.session.status !== 'ENDED' || data.session.sessionId !== access.sessionId || data.departure.participantId !== data.participant.participantId) throw new Error('Invalid departure representation');
  return data;
}
