import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface HelpTopic { id: string; name: string }
export interface PopularQuestion { id: string; question: string }
export interface HelpTopics { topics: HelpTopic[]; popularQuestions: PopularQuestion[] }
export interface FaqLink { label: string; href: string }
export interface FaqItem {
  id: string;
  topic: string;
  question: string;
  paragraphs: string[];
  bullets: string[];
  links: FaqLink[];
}
export interface FaqCollection { items: FaqItem[] }

export async function getHelpTopics(signal?: AbortSignal): Promise<HelpTopics> {
  const response = await httpClient.get<ApiSuccess<HelpTopics>>('/v1/help/topics', { signal });
  if (response.data.success !== true || !Array.isArray(response.data.data?.topics) || !Array.isArray(response.data.data?.popularQuestions)) {
    throw new Error('Unexpected help-topics response');
  }
  return response.data.data;
}

export async function getFaqs(q: string, topic: string, signal?: AbortSignal): Promise<FaqCollection> {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (topic) params.set('topic', topic);
  const query = params.toString();
  const response = await httpClient.get<ApiSuccess<FaqCollection>>(`/v1/faqs${query ? `?${query}` : ''}`, { signal });
  if (response.data.success !== true || !Array.isArray(response.data.data?.items)) throw new Error('Unexpected FAQ response');
  return response.data.data;
}
