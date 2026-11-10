import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export const helpTopicIds = ['orders', 'account', 'shopping', 'delivery', 'payments'] as const;
export type HelpTopicId = (typeof helpTopicIds)[number];

export interface HelpTopic {
  readonly id: HelpTopicId;
  readonly name: string;
}

export interface PopularQuestion {
  readonly id: string;
  readonly question: string;
}

export interface FaqLink {
  readonly label: string;
  readonly href: string;
}

export interface FaqAnswer {
  readonly id: string;
  readonly topic: HelpTopicId;
  readonly question: string;
  readonly paragraphs: readonly string[];
  readonly bullets: readonly string[];
  readonly links: readonly FaqLink[];
}

export interface SafeHelpError {
  readonly statusCode?: number;
  readonly code: string;
  readonly message: string;
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
  readonly noResponse: boolean;
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const allowedLinks = new Set(['/track-order', '/forgot-password', '/account/settings', '/cart', '/wishlist', '/compare', '/checkout']);

export async function getHelpTopics(signal?: AbortSignal): Promise<ApiSuccess<{ readonly topics: readonly HelpTopic[]; readonly popularQuestions: readonly PopularQuestion[] }>> {
  const response = await httpClient.get<unknown>('/v1/help/topics', { signal });
  if (!isRecord(response.data) || response.data.success !== true || response.data.message !== 'Help topics retrieved.' || !isRecord(response.data.data)) {
    throw new Error('MALFORMED_HELP_RESPONSE');
  }
  const topicValue = response.data.data.topics;
  const popularValue = response.data.data.popularQuestions;
  if (!Array.isArray(topicValue) || !Array.isArray(popularValue)) throw new Error('MALFORMED_HELP_RESPONSE');
  const topics = topicValue.map(parseTopic);
  const popularQuestions = popularValue.map(parsePopularQuestion);
  return { success: true, message: response.data.message, data: { topics, popularQuestions } };
}

export async function getFaqs(query: { readonly q?: string; readonly topic?: HelpTopicId }, signal?: AbortSignal): Promise<ApiSuccess<{ readonly items: readonly FaqAnswer[] }>> {
  const response = await httpClient.get<unknown>('/v1/faqs', { params: query, signal });
  if (!isRecord(response.data) || response.data.success !== true || response.data.message !== 'FAQs retrieved.' || !isRecord(response.data.data) || !Array.isArray(response.data.data.items)) {
    throw new Error('MALFORMED_HELP_RESPONSE');
  }
  return { success: true, message: response.data.message, data: { items: response.data.data.items.map(parseFaq) } };
}

export function toHelpError(error: unknown): SafeHelpError {
  if (error instanceof Error && error.message === 'MALFORMED_HELP_RESPONSE') {
    return { code: 'MALFORMED_RESPONSE', message: 'Unable to load help content. Please try again later.', fieldErrors: {}, noResponse: false };
  }
  if (!axios.isAxiosError(error) || !error.response) {
    return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.', fieldErrors: {}, noResponse: true };
  }
  const body: unknown = error.response.data;
  if (!isApiError(body)) {
    return { statusCode: error.response.status, code: 'UNEXPECTED_RESPONSE', message: 'Unable to load help content. Please try again later.', fieldErrors: {}, noResponse: false };
  }
  return {
    statusCode: body.statusCode,
    code: body.code ?? 'REQUEST_FAILED',
    message: body.message,
    fieldErrors: body.errors ?? {},
    noResponse: false,
  };
}

export function isHelpTopicId(value: string): value is HelpTopicId {
  return helpTopicIds.some((topic) => topic === value);
}

export function isQuestionId(value: string): boolean {
  return value.length >= 1 && value.length <= 80 && slugPattern.test(value);
}

export function unicodeLength(value: string): number {
  return Array.from(value).length;
}

function parseTopic(value: unknown): HelpTopic {
  if (!isRecord(value) || typeof value.id !== 'string' || !isHelpTopicId(value.id) || typeof value.name !== 'string' || value.name.trim().length === 0) {
    throw new Error('MALFORMED_HELP_RESPONSE');
  }
  return { id: value.id, name: value.name };
}

function parsePopularQuestion(value: unknown): PopularQuestion {
  if (!isRecord(value) || typeof value.id !== 'string' || !isQuestionId(value.id) || typeof value.question !== 'string' || value.question.trim().length === 0) {
    throw new Error('MALFORMED_HELP_RESPONSE');
  }
  return { id: value.id, question: value.question };
}

function parseFaq(value: unknown): FaqAnswer {
  if (!isRecord(value) || typeof value.id !== 'string' || !isQuestionId(value.id) || typeof value.topic !== 'string' || !isHelpTopicId(value.topic) || typeof value.question !== 'string' || value.question.trim().length === 0) {
    throw new Error('MALFORMED_HELP_RESPONSE');
  }
  if (!isStringArray(value.paragraphs) || !isStringArray(value.bullets) || value.paragraphs.length + value.bullets.length === 0 || !Array.isArray(value.links)) {
    throw new Error('MALFORMED_HELP_RESPONSE');
  }
  const links = value.links.map((link): FaqLink => {
    if (!isRecord(link) || typeof link.label !== 'string' || link.label.trim().length === 0 || typeof link.href !== 'string' || !allowedLinks.has(link.href)) {
      throw new Error('MALFORMED_HELP_RESPONSE');
    }
    return { label: link.label, href: link.href };
  });
  return { id: value.id, topic: value.topic, question: value.question, paragraphs: value.paragraphs, bullets: value.bullets, links };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string' && item.trim().length > 0);
}

function isApiError(value: unknown): value is ApiError {
  return isRecord(value) && value.success === false && typeof value.statusCode === 'number' && typeof value.message === 'string' && typeof value.timestamp === 'string' && typeof value.path === 'string';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
