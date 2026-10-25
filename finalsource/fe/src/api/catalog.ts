import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface CatalogOption { slug: string; name: string }
export interface CatalogFilters { currency: 'USD'; categories: CatalogOption[]; brands: CatalogOption[]; tags: CatalogOption[]; priceRange: { min: number; max: number } | null }
export interface ProductSummary { id: string; slug: string; name: string; imageUrl: string; price: number; compareAtPrice: number | null; currency: 'USD'; ratingAverage: number | null; reviewCount: number; badge: string | null }
export interface ProductResults { items: ProductSummary[]; pagination: { page: number; pageSize: 24; totalItems: number; totalPages: number } }
export interface ProductImage { id: string; url: string; alt: string }
export interface ProductPair { label: string; value: string }
export interface ProductVariant {
  id: string; sku: string; options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  colorHex: string | null; price: number; compareAtPrice: number | null; availability: 'IN_STOCK' | 'OUT_OF_STOCK'; maxQuantity: number;
  images: ProductImage[]; specifications: ProductPair[];
}
export interface ProductDetail {
  product: { id: string; slug: string; name: string; brand: CatalogOption; category: CatalogOption; currency: 'USD'; ratingAverage: number | null; reviewCount: number; images: ProductImage[]; description: string[]; features: string[]; shippingInformation: ProductPair[]; additionalInformation: ProductPair[]; defaultVariantId: string; variants: ProductVariant[] };
  selectedVariantId: string;
  recommendations: { related: ProductSummary[]; accessories: ProductSummary[]; brandProducts: ProductSummary[]; featured: ProductSummary[] };
}

export type ProductSort = 'popular' | 'price_asc' | 'price_desc' | 'newest';
export interface ProductQuery { q?: string; category?: string; brand: string[]; tag: string[]; minPrice?: number; maxPrice?: number; rating?: 5; sort: ProductSort; page: number }

export interface SafeCatalogError { statusCode?: number; code: string; message: string; fieldErrors: Record<string, string[]>; noResponse: boolean }

export async function loadCatalogFilters(signal?: AbortSignal): Promise<ApiSuccess<CatalogFilters>> {
  const response = await httpClient.get<ApiSuccess<CatalogFilters>>('/v1/catalog/filters', { signal });
  return response.data;
}

export async function loadProducts(query: ProductQuery, signal?: AbortSignal): Promise<ApiSuccess<ProductResults>> {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  query.brand.forEach((value) => params.append('brand', value));
  query.tag.forEach((value) => params.append('tag', value));
  if (query.minPrice !== undefined) params.set('minPrice', String(query.minPrice));
  if (query.maxPrice !== undefined) params.set('maxPrice', String(query.maxPrice));
  if (query.rating) params.set('rating', '5');
  if (query.sort !== 'popular') params.set('sort', query.sort);
  if (query.page !== 1) params.set('page', String(query.page));
  const response = await httpClient.get<ApiSuccess<ProductResults>>(`/v1/products?${params.toString()}`, { signal });
  return response.data;
}

export async function loadProductDetail(slug: string, variant: string | undefined, signal?: AbortSignal): Promise<ApiSuccess<ProductDetail>> {
  const params = new URLSearchParams(); if (variant) params.set('variant', variant);
  const suffix = params.toString();
  const response = await httpClient.get<ApiSuccess<ProductDetail>>(`/v1/products/${encodeURIComponent(slug)}${suffix ? `?${suffix}` : ''}`, { signal });
  return response.data;
}

export function toSafeCatalogError(error: unknown): SafeCatalogError {
  if (axios.isCancel(error)) return { code: 'CANCELLED', message: '', fieldErrors: {}, noResponse: false };
  if (!axios.isAxiosError<ApiError>(error) || !error.response) {
    return { code: 'NETWORK_ERROR', message: 'Unable to connect. Please check your connection and try again.', fieldErrors: {}, noResponse: true };
  }
  const body = error.response.data;
  if (!body || body.success !== false || typeof body.message !== 'string') {
    return { statusCode: error.response.status, code: 'UNEXPECTED_RESPONSE', message: 'Unable to load products. Please try again.', fieldErrors: {}, noResponse: false };
  }
  return { statusCode: body.statusCode, code: body.code ?? 'REQUEST_FAILED', message: body.message, fieldErrors: body.errors ?? {}, noResponse: false };
}
