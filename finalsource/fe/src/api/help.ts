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
export interface SupportRequestData { request: SupportRequestReceipt }

export async function getHelpTopics(signal?: AbortSignal): Promise<HelpTopicsData> {
  const response = await httpClient.get<ApiSuccess<HelpTopicsData>>('/v1/help/topics', { signal });
  return response.data.data;
}

export async function getFaqs(filters: { q?: string; topic?: HelpTopicId }, signal?: AbortSignal): Promise<FaqsData> {
  const response = await httpClient.get<ApiSuccess<FaqsData>>('/v1/faqs', { params: filters, signal });
  return response.data.data;
}

export async function submitSupportRequest(input: SupportRequestInput): Promise<SupportRequestReceipt> {
  const response = await httpClient.post<ApiSuccess<SupportRequestData>>('/v1/support/requests', input);
  const receipt = response.data?.data?.request;
  if (
    response.data?.success !== true
    || response.data.message !== 'Your support request has been recorded.'
    || typeof receipt?.reference !== 'string'
    || receipt.reference.length === 0
    || receipt.status !== 'RECEIVED'
    || typeof receipt.receivedAt !== 'string'
    || Number.isNaN(Date.parse(receipt.receivedAt))
  ) {
    throw new Error('Malformed support response');
  }
  return receipt;
}

export type SupportRequestFailure =
  | { kind: 'validation'; message: string; errors: Record<string, string[]> }
  | { kind: 'conflict'; message: string }
  | { kind: 'rate-limit'; message: string; retryAfterSeconds: number }
  | { kind: 'definite'; message: string }
  | { kind: 'uncertain'; message: string };

export function readSupportRequestFailure(error: unknown): SupportRequestFailure {
  if (!axios.isAxiosError<ApiError>(error) || error.code === 'ERR_CANCELED' || !error.response) {
    return { kind: 'uncertain', message: 'We could not confirm receipt. Retry this submission to check.' };
  }
  const { status, data } = error.response;
  if (status === 400 && data?.code === 'VALIDATION_ERROR') {
    return { kind: 'validation', message: 'Please correct the highlighted fields.', errors: data.errors ?? {} };
  }
  if (status === 409 && data?.code === 'SUBMISSION_CONFLICT') {
    return { kind: 'conflict', message: 'This submission identifier was already used for different content.' };
  }
  if (status === 429 && data?.code === 'SUPPORT_RATE_LIMITED' && Number.isInteger(data.retryAfterSeconds) && Number(data.retryAfterSeconds) > 0) {
    return { kind: 'rate-limit', message: 'Too many support requests. Please try again later.', retryAfterSeconds: Number(data.retryAfterSeconds) };
  }
  if (status === 503 && data?.code === 'SUPPORT_UNAVAILABLE') {
    return { kind: 'definite', message: 'Support requests are temporarily unavailable. Please try again later.' };
  }
  if (status === 500 && data?.code === 'INTERNAL_ERROR') {
    return { kind: 'definite', message: 'Unable to complete your request. Please try again later.' };
  }
  return { kind: 'uncertain', message: 'We could not confirm receipt. Retry this submission to check.' };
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
