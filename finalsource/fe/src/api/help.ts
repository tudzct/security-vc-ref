import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type HelpTopicId = 'orders' | 'account' | 'shopping' | 'delivery' | 'payments';
export interface HelpTopic { id: HelpTopicId; name: string }
export interface PopularQuestion { id: string; question: string }
export interface HelpLink { label: string; href: string }
export interface FaqItem {
  id: string; topic: HelpTopicId; question: string;
  paragraphs: string[]; bullets: string[]; links: HelpLink[];
}
export interface HelpTopicsData { topics: HelpTopic[]; popularQuestions: PopularQuestion[] }
export interface FaqsData { items: FaqItem[] }

export async function getHelpTopics(signal?: AbortSignal): Promise<HelpTopicsData> {
  const response = await httpClient.get<ApiSuccess<HelpTopicsData>>('/v1/help/topics', { signal });
  return response.data.data;
}

export async function getFaqs(filters: { q?: string; topic?: HelpTopicId }, signal?: AbortSignal): Promise<FaqsData> {
  const response = await httpClient.get<ApiSuccess<FaqsData>>('/v1/faqs', { params: filters, signal });
  return response.data.data;
}

export function readHelpError(error: unknown): { status?: number; message: string } {
  if (axios.isAxiosError<ApiError>(error)) {
    if (error.code === 'ERR_CANCELED') return { message: '' };
    const status = error.response?.status;
    const body = error.response?.data;
    if (status === 400) return { status, message: 'Please correct the highlighted fields.' };
    if (status === 503 || !error.response) return { status, message: 'Help content is temporarily unavailable. Please try again later.' };
    return { status, message: typeof body?.message === 'string' ? body.message : 'Unable to complete your request. Please try again later.' };
  }
  return { message: 'Unable to complete your request. Please try again later.' };
}
