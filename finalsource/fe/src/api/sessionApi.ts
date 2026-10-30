import type { Recording } from './recordingApi';
import type { ContentShare } from './contentApi';
import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import type { ReactionEvent } from './reactionApi';
import type { StageRequest } from './stageApi';
export interface JoinDraft {
  displayName: string; microphoneEnabled: boolean; cameraEnabled: boolean;
  microphoneDeviceId?: string | null; cameraDeviceId?: string | null; speakerDeviceId?: string | null; virtualBackgroundId?: string | null;
}
export interface JoinedParticipant {
  participantId: string; sessionId: string; displayName: string; role: 'HOST' | 'BROADCASTER' | 'VIEWER' | 'STAGE_PARTICIPANT';
  status: 'JOINED' | 'LEFT'; microphoneEnabled: boolean; cameraEnabled: boolean; version: number; joinedAt: string; leftAt: string | null;
}
export interface SessionSummary {
  sessionId: string; kind: 'LIVE_STREAM' | 'VIDEO_CONFERENCE'; status: 'LOBBY' | 'LIVE' | 'ENDED'; version: number;
  hostParticipantId: string | null; spotlightedParticipantId: string | null; endedAt: string | null;
}
export interface MediaPreference { participantId: string; microphoneDeviceId: string | null; cameraDeviceId: string | null; speakerDeviceId: string | null; virtualBackgroundId: string | null; updatedAt: string }
export interface ViewPreference { participantId: string; layout: 'EQUAL_PROMINENCE' | 'SIDEBAR' | 'PRESENTER'; focusedParticipantId: string | null; sidePanel: 'CHAT' | 'PARTICIPANTS' | 'SETTINGS' | null; pictureInPicture: boolean; updatedAt: string }
export interface StreamSummary { streamId: string; sessionId: string; status: string; version: number; startedAt: string | null; endedAt: string | null }
export interface JoinResult { participant: JoinedParticipant; session: SessionSummary; stream: StreamSummary | null; media: MediaPreference; view: ViewPreference }
export interface SessionState extends Omit<JoinResult, 'participant'> {
  selfParticipant: JoinedParticipant;
  recording: Recording | null; share: ContentShare | null;
  stageRequests: StageRequest[]; reactions: ReactionEvent[]; nextReactionCursor: string;
}
export async function joinSession(access: SessionAccess, draft: Readonly<JoinDraft>, idempotencyKey: string, signal: AbortSignal): Promise<JoinResult> {
  const response = await httpClient.post<ApiSuccess<JoinResult>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/participants`, draft, {
    signal, headers: { Authorization: `Bearer ${access.accessToken}`, 'Idempotency-Key': idempotencyKey, 'Content-Type': 'application/json' },
  });
  return response.data.data;
}
export async function readSessionState(access: SessionAccess, cursor: string | undefined, signal: AbortSignal): Promise<SessionState> {
  const response = await httpClient.get<ApiSuccess<SessionState>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/state`, {
    signal, params: cursor === undefined ? undefined : { reactionCursor: cursor }, headers: { Authorization: `Bearer ${access.accessToken}` },
  });
  return response.data.data;
}
export function sessionError(error: unknown): string {
  if (axios.isAxiosError<unknown>(error)) {
    const data = error.response?.data;
    if (typeof data === 'object' && data !== null && 'message' in data && data.message === 'The request could not be completed.') return data.message;
  }
  return 'The request could not be completed.';
}

export function isDefinitiveJoinRejection(error: unknown): boolean {
  return axios.isAxiosError(error) && [400,401,403,404,409,422].includes(error.response?.status ?? 0);
}
