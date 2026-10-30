import type { ApiSuccess } from './types';
import { httpClient } from './httpClient';
import type { SessionAccess } from './sessionAccess';
import type { JoinedParticipant } from './sessionApi';

export interface StageRequest {
  requestId: string; sessionId: string; participantId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED'; version: number;
  decidedByParticipantId: string | null; createdAt: string; decidedAt: string | null;
}
export type StageCommand = { action: 'CREATE'; requestId?: null; expectedVersion?: null }
  | { action: 'CANCEL' | 'ACCEPT' | 'REJECT'; requestId: string; expectedVersion: number };
export interface StageResult { request: StageRequest; participant: JoinedParticipant; sessionVersion: number }
export function stageIntentKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
}
export async function submitStage(access: Readonly<SessionAccess>, command: StageCommand, key: string, signal: AbortSignal): Promise<StageResult> {
  const response = await httpClient.post<ApiSuccess<StageResult>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/stage-request-commands`, command, {
    signal, headers: { Authorization: `Bearer ${access.accessToken}`, 'Idempotency-Key': key, 'Content-Type': 'application/json' },
  });
  return response.data.data;
}
