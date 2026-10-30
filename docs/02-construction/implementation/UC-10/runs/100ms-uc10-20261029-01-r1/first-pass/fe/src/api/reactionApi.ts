import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
export const reactionGlyphs = { LIKE: '👍', CLAP: '👏', HEART: '❤️', CELEBRATE: '🎉', HAND: '✋', SURPRISE: '😮' } as const;
export type ReactionCode = keyof typeof reactionGlyphs;
export interface ReactionEvent { reactionId: string; sessionId: string; participantId: string; reaction: ReactionCode; createdAt: string; sequence: number }
export async function sendReaction(access: Readonly<SessionAccess>, reaction: ReactionCode, key: string, signal: AbortSignal): Promise<ReactionEvent> {
  const response = await httpClient.post<ApiSuccess<{ reaction: ReactionEvent }>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/reactions`, JSON.stringify(reaction), {
    signal, timeout: 10_000, headers: { Authorization: `Bearer ${access.accessToken}`, 'Idempotency-Key': key, 'Content-Type': 'application/json' },
  });
  return response.data.data.reaction;
}
