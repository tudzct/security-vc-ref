import { httpClient } from './httpClient';

export interface HelpTopic { id: string; name: string }
export interface PopularQuestion { id: string; question: string }
export interface HelpLink { label: string; href: string }
export interface FaqItem { id: string; topic: string; question: string; paragraphs: string[]; bullets: string[]; links: HelpLink[] }
interface ApiSuccess<T> { success: true; message: string; data: T }

export interface SupportRequestInput {
  submissionId: string;
  email: string;
  subject: string;
  message: string | null;
}

export interface SupportRequestReceipt {
  reference: string;
  status: 'RECEIVED';
  receivedAt: string;
}

export async function getHelpTopics(signal?: AbortSignal): Promise<{ topics: HelpTopic[]; popularQuestions: PopularQuestion[] }> {
  const response = await httpClient.get<ApiSuccess<{ topics: HelpTopic[]; popularQuestions: PopularQuestion[] }>>('/v1/help/topics', { signal });
  return response.data.data;
}

export async function getFaqs(query: { q?: string; topic?: string }, signal?: AbortSignal): Promise<FaqItem[]> {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.topic) params.set('topic', query.topic);
  const response = await httpClient.get<ApiSuccess<{ items: FaqItem[] }>>('/v1/faqs', { params, signal });
  return response.data.data.items;
}

export async function submitSupportRequest(input: SupportRequestInput, signal?: AbortSignal): Promise<SupportRequestReceipt> {
  const response = await httpClient.post<unknown>('/v1/support/requests', input, { signal });
  const body = response.data;
  if (!isRecord(body) || body.success !== true || !isRecord(body.data) || !isRecord(body.data.request)) {
    throw new Error('Malformed support request response');
  }
  const receipt = body.data.request;
  if (typeof receipt.reference !== 'string' || receipt.reference.length === 0 || receipt.status !== 'RECEIVED' || typeof receipt.receivedAt !== 'string') {
    throw new Error('Malformed support request response');
  }
  return { reference: receipt.reference, status: 'RECEIVED', receivedAt: receipt.receivedAt };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
