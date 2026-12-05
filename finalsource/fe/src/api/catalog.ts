import { httpClient } from './httpClient';

export type CatalogOption = { slug: string; name: string };
export type CatalogFilters = { currency: 'USD'; categories: CatalogOption[]; brands: CatalogOption[]; tags: CatalogOption[]; priceRange: { min: number; max: number } | null };
export type CatalogProduct = { id: string; slug: string; name: string; imageUrl: string; price: number; compareAtPrice: number | null; currency: string; ratingAverage: number | null; reviewCount: number; badge: string | null };
export type ProductPage = { items: CatalogProduct[]; pagination: { page: number; pageSize: number; totalItems: number; totalPages: number } };
type Envelope<T> = { success: boolean; message: string; data: T };
const integer = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const validOption = (value: CatalogOption) => value !== null && typeof value === 'object' && typeof value.slug === 'string' && value.slug.length > 0 && typeof value.name === 'string';
const validProduct = (value: CatalogProduct) => value !== null && typeof value === 'object' && typeof value.id === 'string' && typeof value.slug === 'string' && typeof value.name === 'string' && typeof value.imageUrl === 'string' && integer(value.price) && (value.compareAtPrice === null || integer(value.compareAtPrice)) && value.currency === 'USD' && (value.ratingAverage === null || (typeof value.ratingAverage === 'number' && Number.isFinite(value.ratingAverage) && value.ratingAverage >= 0 && value.ratingAverage <= 5)) && integer(value.reviewCount) && (value.badge === null || typeof value.badge === 'string');
export async function loadCatalogFilters(signal: AbortSignal): Promise<CatalogFilters> {
  const response = await httpClient.get<Envelope<CatalogFilters>>('/v1/catalog/filters', { signal });
  const data = response.data?.data;
  if (!response.data?.success || !data || data.currency !== 'USD' || !Array.isArray(data.categories) || !data.categories.every(validOption) || !Array.isArray(data.brands) || !data.brands.every(validOption) || !Array.isArray(data.tags) || !data.tags.every(validOption) || (data.priceRange !== null && (!data.priceRange || !integer(data.priceRange.min) || !integer(data.priceRange.max) || data.priceRange.min > data.priceRange.max))) throw new Error('Invalid response');
  return data;
}
export async function loadProducts(query: string, signal: AbortSignal): Promise<ProductPage> {
  const response = await httpClient.get<Envelope<ProductPage>>(`/v1/products${query ? `?${query}` : ''}`, { signal });
  const data = response.data?.data;
  if (!response.data?.success || !data || !Array.isArray(data.items) || !data.items.every(validProduct) || data.items.length > 24 || !data.pagination || !integer(data.pagination.totalItems) || !integer(data.pagination.totalPages) || !integer(data.pagination.page) || data.pagination.page < 1 || data.pagination.pageSize !== 24 || data.pagination.totalPages !== Math.ceil(data.pagination.totalItems / 24) || (data.pagination.totalPages === 0 ? data.pagination.page !== 1 : data.pagination.page > data.pagination.totalPages)) throw new Error('Invalid response');
  return data;
}
