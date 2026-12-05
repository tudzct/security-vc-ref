import axios from 'axios';
import type { ApiError, ApiSuccess } from './types';
import { httpClient } from './httpClient';

export interface BlogCategory { slug: string; name: string }
export interface BlogTag { slug: string; name: string }
export interface BlogSummary {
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
export interface BlogMetadata {
  categories: BlogCategory[];
  tags: BlogTag[];
  latest: BlogSummary[];
  gallery: Array<{ url: string; alt: string }>;
}
export interface BlogListResult {
  items: BlogSummary[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
export interface BlogArticle extends BlogSummary { body: BlogBodyBlock[] }

export function getBlogMetadata(signal?: AbortSignal): Promise<BlogMetadata> {
  return httpClient.get<ApiSuccess<BlogMetadata>>('/v1/blog/metadata', { signal }).then((response) => response.data.data);
}

export function getBlogArticles(search: string, signal?: AbortSignal): Promise<BlogListResult> {
  const suffix = search ? '?' + search : '';
  return httpClient.get<ApiSuccess<BlogListResult>>('/v1/blog/articles' + suffix, { signal }).then((response) => response.data.data);
}

export function getBlogArticle(slug: string, signal?: AbortSignal): Promise<BlogArticle> {
  return httpClient.get<ApiSuccess<{ article: BlogArticle }>>('/v1/blog/articles/' + encodeURIComponent(slug), { signal })
    .then((response) => response.data.data.article);
}

export function getBlogError(error: unknown, fallback: string): { message: string; code: string | null } {
  if (axios.isAxiosError<ApiError>(error)) {
    const response = error.response?.data;
    if (response && typeof response.message === 'string') {
      return { message: response.message, code: typeof response.code === 'string' ? response.code : null };
    }
  }
  return { message: fallback, code: null };
}
