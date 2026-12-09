import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface BlogCategory { slug: string; name: string }
export interface BlogTag { slug: string; name: string }
export interface BlogGalleryImage { url: string; alt: string }
export interface BlogArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  imageAlt: string;
  authorName: string;
  category: BlogCategory;
  tags: BlogTag[];
  publishedAt: string;
  commentCount: number;
}
export type BlogBodyBlock =
  | { type: 'paragraph' | 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string; attribution: string | null }
  | { type: 'image'; url: string; alt: string; caption: string | null };
export interface BlogArticle extends BlogArticleSummary { body: BlogBodyBlock[] }
export interface BlogMetadata {
  categories: BlogCategory[];
  tags: BlogTag[];
  latest: BlogArticleSummary[];
  gallery: BlogGalleryImage[];
}
export interface BlogArticlePage {
  items: BlogArticleSummary[];
  page: number;
  pageSize: 8;
  totalItems: number;
  totalPages: number;
}
export interface BlogFilters { q?: string; category?: string; tag?: string; sort?: string; page?: string }

export interface BlogRequestError extends Error {
  statusCode?: number;
  code?: string;
}

function requestError(error: unknown): BlogRequestError {
  if (axios.isAxiosError<ApiError>(error)) {
    const payload = error.response?.data;
    const message = typeof payload?.message === 'string'
      ? payload.message
      : 'Blog content is temporarily unavailable. Please try again later.';
    return Object.assign(new Error(message), {
      statusCode: payload?.statusCode ?? error.response?.status,
      code: payload?.code,
    });
  }
  return Object.assign(new Error('Blog content is temporarily unavailable. Please try again later.'), {});
}

async function getData<T>(path: string, params?: BlogFilters, signal?: AbortSignal): Promise<T> {
  try {
    const response = await httpClient.get<ApiSuccess<T>>(path, { params, signal });
    return response.data.data;
  } catch (error: unknown) {
    throw requestError(error);
  }
}

export function getBlogMetadata(signal?: AbortSignal): Promise<BlogMetadata> {
  return getData<BlogMetadata>('/v1/blog/metadata', undefined, signal);
}

export function getBlogArticles(filters: BlogFilters, signal?: AbortSignal): Promise<BlogArticlePage> {
  return getData<BlogArticlePage>('/v1/blog/articles', filters, signal);
}

export function getBlogArticle(slug: string, signal?: AbortSignal): Promise<{ article: BlogArticle }> {
  return getData<{ article: BlogArticle }>(`/v1/blog/articles/${encodeURIComponent(slug)}`, undefined, signal);
}
