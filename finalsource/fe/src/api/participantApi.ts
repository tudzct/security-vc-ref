import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import type { JoinedParticipant } from './sessionApi';
export interface ParticipantPage { items: JoinedParticipant[]; nextCursor: string | null }
export async function listParticipants(access: Readonly<SessionAccess>, cursor: string | undefined, signal: AbortSignal): Promise<ParticipantPage> {
  const response = await httpClient.get<ApiSuccess<ParticipantPage>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/participants`, {
    signal, timeout: 12000, params: { pageSize: 50, ...(cursor === undefined ? {} : { cursor }) },
    headers: { Accept: 'application/json', Authorization: `Bearer ${access.accessToken}` },
  });
  return response.data.data;
}
