import { HttpStatus } from '@nestjs/common';
import { blogSortValues, BlogListQuery, BlogSort } from './blog.types';
import { BlogError } from './blog-error';

const allowed = new Set(['q', 'category', 'tag', 'sort', 'page']);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseBlogListQuery(rawUrl: string): BlogListQuery {
  const params = new URL(rawUrl, 'http://localhost').searchParams;
  const errors: Record<string, string[]> = {};
  for (const key of new Set(params.keys())) {
    if (!allowed.has(key)) errors[key] = ['This query parameter is not supported.'];
    else if (params.getAll(key).length !== 1) errors[key] = ['Supply this query parameter once.'];
  }

  const qRaw = params.get('q');
  const q = qRaw?.trim() || undefined;
  if (q && Array.from(q).length > 100) errors.q = ['Search must contain at most 100 characters.'];
  const category = optionalSlug(params.get('category'), 'category', errors);
  const tag = optionalSlug(params.get('tag'), 'tag', errors);
  const sortRaw = params.get('sort');
  const sort: BlogSort = sortRaw && blogSortValues.includes(sortRaw as BlogSort) ? sortRaw as BlogSort : 'popular';
  if (sortRaw && !blogSortValues.includes(sortRaw as BlogSort)) errors.sort = ['Sort must be newest, oldest, or popular.'];
  const pageRaw = params.get('page');
  const page = pageRaw === null ? 1 : Number(pageRaw);
  if (pageRaw !== null && (!/^[1-9]\d*$/.test(pageRaw) || !Number.isSafeInteger(page) || page > 1_000_000)) {
    errors.page = ['Page must be an integer from 1 to 1000000.'];
  }
  if (Object.keys(errors).length > 0) invalid(errors);
  return { q, category, tag, sort, page };
}

export function validateBlogSlug(slug: string): void {
  if (slug.length > 160 || !slugPattern.test(slug)) invalid({ slug: ['Slug format is invalid.'] });
}

export function rejectQuery(rawUrl: string): void {
  if ([...new URL(rawUrl, 'http://localhost').searchParams.keys()].length > 0) invalid({ query: ['Query parameters are not supported.'] });
}

function optionalSlug(value: string | null, field: string, errors: Record<string, string[]>): string | undefined {
  if (value === null) return undefined;
  if (value.length > 160 || !slugPattern.test(value)) errors[field] = ['Use a lowercase metadata slug.'];
  return value;
}

function invalid(errors: Record<string, string[]>): never {
  throw new BlogError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors);
}
