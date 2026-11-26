import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface BlogOption { readonly slug: string; readonly name: string }
export interface BlogSummary {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly imageUrl: string | null;
  readonly imageAlt: string;
  readonly authorName: string;
  readonly category: BlogOption;
  readonly tags: readonly BlogOption[];
  readonly publishedAt: string;
  readonly commentCount: number;
}
export type BlogBodyBlock =
  | { readonly type: 'paragraph' | 'heading'; readonly text: string }
  | { readonly type: 'list'; readonly items: readonly string[] }
  | { readonly type: 'quote'; readonly text: string; readonly attribution: string | null }
  | { readonly type: 'image'; readonly url: string; readonly alt: string; readonly caption: string | null };
export interface BlogArticle extends BlogSummary { readonly body: readonly BlogBodyBlock[] }
export interface BlogMetadata {
  readonly categories: readonly BlogOption[];
  readonly tags: readonly BlogOption[];
  readonly latest: readonly BlogSummary[];
  readonly gallery: ReadonlyArray<{ readonly url: string; readonly alt: string }>;
}
export interface BlogPage {
  readonly items: readonly BlogSummary[];
  readonly page: number;
  readonly pageSize: 8;
  readonly totalItems: number;
  readonly totalPages: number;
}
export type BlogSort = 'newest' | 'oldest' | 'popular';
export interface BlogQuery {
  readonly q?: string;
  readonly category?: string;
  readonly tag?: string;
  readonly sort: BlogSort;
  readonly page: number;
}
export interface BlogUiError {
  readonly kind: 'validation' | 'not-found' | 'service' | 'network' | 'shape';
  readonly message: string;
  readonly code?: string;
}

export async function fetchBlogMetadata(signal?: AbortSignal): Promise<BlogMetadata> {
  try {
    const response = await httpClient.get<ApiSuccess<BlogMetadata>>('/v1/blog/metadata', { signal });
    if (!isSuccess(response.data) || !isMetadata(response.data.data)) throw shapeError();
    return response.data.data;
  } catch (error: unknown) { throw mapBlogError(error); }
}

export async function fetchBlogArticles(query: BlogQuery, signal?: AbortSignal): Promise<BlogPage> {
  try {
    const response = await httpClient.get<ApiSuccess<BlogPage>>('/v1/blog/articles', { params: toSearchParams(query), signal });
    if (!isSuccess(response.data) || !isPage(response.data.data)) throw shapeError();
    return response.data.data;
  } catch (error: unknown) { throw mapBlogError(error); }
}

export async function fetchBlogArticle(slug: string, signal?: AbortSignal): Promise<BlogArticle> {
  try {
    const response = await httpClient.get<ApiSuccess<{ article: BlogArticle }>>(`/v1/blog/articles/${encodeURIComponent(slug)}`, { signal });
    if (!isSuccess(response.data) || !isRecord(response.data.data) || !isArticle(response.data.data.article)) throw shapeError();
    return response.data.data.article;
  } catch (error: unknown) { throw mapBlogError(error); }
}

export function blogQueryToSearch(query: BlogQuery): string {
  const params = toSearchParams(query);
  return params.size > 0 ? `?${params.toString()}` : '';
}

function toSearchParams(query: BlogQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  if (query.tag) params.set('tag', query.tag);
  if (query.sort !== 'popular') params.set('sort', query.sort);
  if (query.page !== 1) params.set('page', String(query.page));
  return params;
}

function mapBlogError(error: unknown): BlogUiError {
  if (isBlogUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError();
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) return { kind: 'network', message: 'Unable to complete your request. Please try again later.' };
  const { status, data } = error.response;
  const message = typeof data?.message === 'string' ? data.message : undefined;
  if (status === 400) return { kind: 'validation', code: data?.code, message: message ?? 'Please correct the highlighted fields.' };
  if (status === 404 && data?.code === 'ARTICLE_NOT_FOUND') return { kind: 'not-found', code: data.code, message: message ?? 'This article is not available.' };
  if (status === 503) return { kind: 'service', code: data?.code, message: message ?? 'Blog content is temporarily unavailable. Please try again later.' };
  return { kind: 'service', code: data?.code, message: message ?? 'Unable to complete your request. Please try again later.' };
}

function isSuccess<T>(value: ApiSuccess<T>): value is ApiSuccess<T> {
  return value?.success === true && typeof value.message === 'string' && 'data' in value;
}
function isMetadata(value: unknown): value is BlogMetadata {
  return isRecord(value) && Array.isArray(value.categories) && Array.isArray(value.tags)
    && Array.isArray(value.latest) && Array.isArray(value.gallery);
}
function isPage(value: unknown): value is BlogPage {
  return isRecord(value) && Array.isArray(value.items) && typeof value.page === 'number'
    && value.pageSize === 8 && typeof value.totalItems === 'number' && typeof value.totalPages === 'number';
}
function isArticle(value: unknown): value is BlogArticle {
  return isRecord(value) && typeof value.id === 'string' && typeof value.slug === 'string'
    && typeof value.title === 'string' && typeof value.excerpt === 'string' && Array.isArray(value.body);
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function shapeError(): BlogUiError { return { kind: 'shape', message: 'Unable to complete your request. Please try again later.' }; }
function isBlogUiError(error: unknown): error is BlogUiError {
  return isRecord(error) && typeof error.kind === 'string' && typeof error.message === 'string';
}
