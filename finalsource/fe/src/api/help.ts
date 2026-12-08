import { httpClient } from './httpClient';

export interface HelpTopic { id: string; name: string }
export interface PopularQuestion { id: string; question: string }
export interface HelpLink { label: string; href: string }
export interface FaqItem { id: string; topic: string; question: string; paragraphs: string[]; bullets: string[]; links: HelpLink[] }
interface ApiSuccess<T> { success: true; message: string; data: T }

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
