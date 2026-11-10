import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError } from './types';

export type BlogSort = 'newest' | 'oldest' | 'popular';
export interface BlogTaxonomy { readonly slug: string; readonly name: string }
export interface BlogSummary {
  readonly id: string; readonly slug: string; readonly title: string; readonly excerpt: string;
  readonly imageUrl: string | null; readonly imageAlt: string; readonly authorName: string;
  readonly category: BlogTaxonomy; readonly tags: readonly BlogTaxonomy[]; readonly publishedAt: string; readonly commentCount: number;
}
export type BlogBlock =
  | { readonly type: 'paragraph' | 'heading'; readonly text: string }
  | { readonly type: 'list'; readonly items: readonly string[] }
  | { readonly type: 'quote'; readonly text: string; readonly attribution: string | null }
  | { readonly type: 'image'; readonly url: string; readonly alt: string; readonly caption: string | null };
export interface BlogArticle extends BlogSummary { readonly body: readonly BlogBlock[] }
export interface BlogMetadata { readonly categories: readonly BlogTaxonomy[]; readonly tags: readonly BlogTaxonomy[]; readonly latest: readonly BlogSummary[]; readonly gallery: readonly { readonly url: string; readonly alt: string }[] }
export interface BlogPage { readonly items: readonly BlogSummary[]; readonly page: number; readonly pageSize: 8; readonly totalItems: number; readonly totalPages: number }
export interface BlogFailure { readonly code: string; readonly message: string; readonly statusCode?: number; readonly noResponse: boolean }

export async function getBlogMetadata(signal?: AbortSignal): Promise<BlogMetadata> {
  const response = await httpClient.get<unknown>('/v1/blog/metadata', { signal });
  const data = unwrap(response.data, 'Blog metadata retrieved.');
  if (!isRecord(data) || !Array.isArray(data.categories) || !Array.isArray(data.tags) || !Array.isArray(data.latest) || !Array.isArray(data.gallery)) throw malformed();
  return { categories: data.categories.map(taxonomy), tags: data.tags.map(taxonomy), latest: data.latest.map(summary), gallery: data.gallery.map((item) => { if (!isRecord(item) || !safeLocalImage(item.url) || typeof item.alt !== 'string') throw malformed(); return { url: item.url, alt: item.alt }; }) };
}

export async function getBlogArticles(params: { readonly q?: string; readonly category?: string; readonly tag?: string; readonly sort: BlogSort; readonly page: number }, signal?: AbortSignal): Promise<BlogPage> {
  const response = await httpClient.get<unknown>('/v1/blog/articles', { params, signal });
  const data = unwrap(response.data, 'Blog articles retrieved.');
  if (!isRecord(data) || !Array.isArray(data.items) || !integer(data.page) || data.pageSize !== 8 || !integer(data.totalItems) || !integer(data.totalPages)) throw malformed();
  return { items: data.items.map(summary), page: data.page, pageSize: 8, totalItems: data.totalItems, totalPages: data.totalPages };
}

export async function getBlogArticle(slug: string, signal?: AbortSignal): Promise<BlogArticle> {
  const response = await httpClient.get<unknown>(`/v1/blog/articles/${encodeURIComponent(slug)}`, { signal });
  const data = unwrap(response.data, 'Blog article retrieved.');
  if (!isRecord(data) || !isRecord(data.article) || !Array.isArray(data.article.body)) throw malformed();
  return { ...summary(data.article), body: data.article.body.map(block) };
}

export function blogFailure(error: unknown): BlogFailure {
  if (error instanceof Error && error.message === 'MALFORMED_BLOG_RESPONSE') return { code: 'MALFORMED_RESPONSE', message: 'Blog content could not be verified. Please try again later.', noResponse: false };
  if (!axios.isAxiosError(error) || !error.response) return { code: 'NETWORK_ERROR', message: 'Unable to connect. Check your connection and try again.', noResponse: true };
  const body: unknown = error.response.data;
  if (!isApiError(body)) return { code: 'UNEXPECTED_RESPONSE', message: 'Blog content is temporarily unavailable. Please try again later.', statusCode: error.response.status, noResponse: false };
  return { code: body.code ?? 'REQUEST_FAILED', message: body.message, statusCode: body.statusCode, noResponse: false };
}

function unwrap(value: unknown, message: string): unknown { if (!isRecord(value) || value.success !== true || value.message !== message || !('data' in value)) throw malformed(); return value.data; }
function taxonomy(value: unknown): BlogTaxonomy { if (!isRecord(value) || !slug(value.slug) || typeof value.name !== 'string' || !value.name.trim()) throw malformed(); return { slug: value.slug, name: value.name }; }
function summary(value: unknown): BlogSummary { if (!isRecord(value) || typeof value.id !== 'string' || !slug(value.slug) || typeof value.title !== 'string' || typeof value.excerpt !== 'string' || !(value.imageUrl === null || safeLocalImage(value.imageUrl)) || typeof value.imageAlt !== 'string' || typeof value.authorName !== 'string' || !Array.isArray(value.tags) || typeof value.publishedAt !== 'string' || Number.isNaN(Date.parse(value.publishedAt)) || !integer(value.commentCount) || value.commentCount < 0) throw malformed(); return { id: value.id, slug: value.slug, title: value.title, excerpt: value.excerpt, imageUrl: value.imageUrl, imageAlt: value.imageAlt, authorName: value.authorName, category: taxonomy(value.category), tags: value.tags.map(taxonomy), publishedAt: value.publishedAt, commentCount: value.commentCount }; }
function block(value: unknown): BlogBlock { if (!isRecord(value) || typeof value.type !== 'string') throw malformed(); switch (value.type) { case 'paragraph': case 'heading': if (typeof value.text !== 'string' || !value.text.trim()) throw malformed(); return { type: value.type, text: value.text }; case 'list': if (!Array.isArray(value.items) || !value.items.every((item) => typeof item === 'string' && item.trim())) throw malformed(); return { type: 'list', items: value.items }; case 'quote': if (typeof value.text !== 'string' || !(value.attribution === null || typeof value.attribution === 'string')) throw malformed(); return { type: 'quote', text: value.text, attribution: value.attribution }; case 'image': if (!safeLocalImage(value.url) || typeof value.alt !== 'string' || !(value.caption === null || typeof value.caption === 'string')) throw malformed(); return { type: 'image', url: value.url, alt: value.alt, caption: value.caption }; default: throw malformed(); } }
function safeLocalImage(value: unknown): value is string { return typeof value === 'string' && /^\/images\/blog\/[a-z0-9-]+\.(?:jpg|png)$/.test(value); }
function slug(value: unknown): value is string { return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value); }
function integer(value: unknown): value is number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0; }
function malformed(): Error { return new Error('MALFORMED_BLOG_RESPONSE'); }
function isApiError(value: unknown): value is ApiError { return isRecord(value) && value.success === false && typeof value.statusCode === 'number' && typeof value.message === 'string' && typeof value.timestamp === 'string' && typeof value.path === 'string'; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
