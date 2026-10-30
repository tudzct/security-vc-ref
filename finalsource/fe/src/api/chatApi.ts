import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';

export interface ChatMessage { messageId: string; sessionId: string; senderParticipantId: string; body: string; sentAt: string; sequence: number }
export interface MessagePage { items: ChatMessage[]; nextCursor: string }
const path = (access: Readonly<SessionAccess>) => `/v1/sessions/${encodeURIComponent(access.sessionId)}/chat/messages`;
export async function readMessages(access: Readonly<SessionAccess>, cursor: string | undefined, signal: AbortSignal): Promise<MessagePage> {
  const response = await httpClient.get<ApiSuccess<MessagePage>>(path(access), {
    signal, timeout: 12000, params: { pageSize: 50, ...(cursor === undefined ? {} : { cursor }) },
    headers: { Accept: 'application/json', Authorization: `Bearer ${access.accessToken}` },
  });
  return response.data.data;
}
export async function createMessage(access: Readonly<SessionAccess>, text: string, key: string, signal: AbortSignal): Promise<ChatMessage> {
  const response = await httpClient.post<ApiSuccess<{ message: ChatMessage }>>(path(access), JSON.stringify(text), {
    signal, timeout: 12000, headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'Idempotency-Key': key, Authorization: `Bearer ${access.accessToken}` },
  });
  return response.data.data.message;
}
