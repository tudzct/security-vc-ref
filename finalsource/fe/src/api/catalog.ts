import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export interface CatalogOption { slug: string; name: string }
export interface CatalogFilters {
  currency: 'USD';
  categories: CatalogOption[];
  brands: CatalogOption[];
  tags: CatalogOption[];
  priceRange: { min: number; max: number } | null;
}
export interface CatalogProduct {
  id: string; slug: string; name: string; imageUrl: string; price: number;
  compareAtPrice: number | null; currency: 'USD'; ratingAverage: number | null;
  reviewCount: number; badge: string | null;
}
export interface ProductPage {
  items: CatalogProduct[];
  pagination: { page: number; pageSize: 24; totalItems: number; totalPages: number };
}
export interface ProductQuery {
  q?: string; category?: string; brands: string[]; tags: string[];
  minPrice?: number; maxPrice?: number; rating?: 5;
  sort: 'popular' | 'price_asc' | 'price_desc' | 'newest'; page: number;
}
export interface CatalogUiError { kind: 'validation' | 'service' | 'network' | 'shape'; message: string }
export interface ProductImage { id: string; url: string; alt: string }
export interface LabelValue { label: string; value: string }
export interface ProductVariant {
  id: string; sku: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  colorHex: string | null; price: number; compareAtPrice: number | null;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK'; maxQuantity: number;
  images: ProductImage[]; specifications: LabelValue[];
}
export interface ProductDetail {
  product: {
    id: string; slug: string; name: string;
    brand: CatalogOption; category: CatalogOption; currency: 'USD';
    ratingAverage: number | null; reviewCount: number; images: ProductImage[];
    description: string[]; features: string[]; shippingInformation: LabelValue[];
    additionalInformation: LabelValue[]; defaultVariantId: string; variants: ProductVariant[];
  };
  selectedVariantId: string;
  recommendations: {
    related: CatalogProduct[]; accessories: CatalogProduct[];
    brandProducts: CatalogProduct[]; featured: CatalogProduct[];
  };
}
export interface ProductDetailUiError {
  kind: 'validation' | 'product-not-found' | 'variant-not-found' | 'service' | 'network' | 'shape';
  message: string;
  code?: string;
}

export async function fetchCatalogFilters(signal?: AbortSignal): Promise<CatalogFilters> {
  try {
    const response = await httpClient.get<ApiSuccess<CatalogFilters>>('/v1/catalog/filters', { signal });
    if (!isSuccess(response.data)) throw shapeError();
    return response.data.data;
  } catch (error: unknown) { throw mapCatalogError(error); }
}

export async function fetchProducts(query: ProductQuery, signal?: AbortSignal): Promise<ProductPage> {
  try {
    const response = await httpClient.get<ApiSuccess<ProductPage>>('/v1/products', { params: toSearchParams(query), signal });
    if (!isSuccess(response.data) || !Array.isArray(response.data.data?.items) || !response.data.data?.pagination) throw shapeError();
    return response.data.data;
  } catch (error: unknown) { throw mapCatalogError(error); }
}

export async function fetchProductDetail(slug: string, variant?: string, signal?: AbortSignal): Promise<ProductDetail> {
  try {
    const response = await httpClient.get<ApiSuccess<ProductDetail>>(`/v1/products/${encodeURIComponent(slug)}`, {
      params: variant ? { variant } : undefined,
      signal,
    });
    if (!isSuccess(response.data) || !isProductDetail(response.data.data)) throw detailShapeError();
    return response.data.data;
  } catch (error: unknown) {
    throw mapProductDetailError(error);
  }
}

export function queryToSearch(query: ProductQuery): string {
  const params = toSearchParams(query);
  return params.toString() ? `?${params.toString()}` : '';
}

function toSearchParams(query: ProductQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  query.brands.forEach((brand) => params.append('brand', brand));
  query.tags.forEach((tag) => params.append('tag', tag));
  if (query.minPrice !== undefined) params.set('minPrice', String(query.minPrice));
  if (query.maxPrice !== undefined) params.set('maxPrice', String(query.maxPrice));
  if (query.rating === 5) params.set('rating', '5');
  if (query.sort !== 'popular') params.set('sort', query.sort);
  if (query.page !== 1) params.set('page', String(query.page));
  return params;
}

function isSuccess<T>(value: ApiSuccess<T>): value is ApiSuccess<T> {
  return value?.success === true && typeof value.message === 'string' && 'data' in value;
}
function shapeError(): CatalogUiError { return { kind: 'shape', message: 'Unable to load products. Please try again.' }; }
function mapCatalogError(error: unknown): CatalogUiError {
  if (isCatalogUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return shapeError();
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) return { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
  const status = error.response.status;
  const message = typeof error.response.data?.message === 'string' ? error.response.data.message : undefined;
  if (status === 400) return { kind: 'validation', message: message ?? 'Please correct the highlighted fields.' };
  if (status === 503) return { kind: 'service', message: message ?? 'The product catalog is temporarily unavailable. Please try again later.' };
  return { kind: 'service', message: message ?? 'Unable to complete your request. Please try again later.' };
}
function isCatalogUiError(error: unknown): error is CatalogUiError {
  return typeof error === 'object' && error !== null && 'kind' in error && 'message' in error;
}

function mapProductDetailError(error: unknown): ProductDetailUiError {
  if (isProductDetailUiError(error)) return error;
  if (!axios.isAxiosError<ApiError>(error)) return detailShapeError();
  if (error.code === 'ERR_CANCELED') throw error;
  if (!error.response) return { kind: 'network', message: 'Unable to connect. Please check your connection and try again.' };
  const status = error.response.status;
  const code = error.response.data?.code;
  const message = typeof error.response.data?.message === 'string' ? error.response.data.message : undefined;
  if (status === 400) return { kind: 'validation', code, message: message ?? 'Please correct the highlighted fields.' };
  if (status === 404 && code === 'PRODUCT_NOT_FOUND') return { kind: 'product-not-found', code, message: message ?? 'This product is not available.' };
  if (status === 404 && code === 'VARIANT_NOT_FOUND') return { kind: 'variant-not-found', code, message: message ?? 'This product configuration is not available.' };
  if (status === 503) return { kind: 'service', code, message: message ?? 'The product catalog is temporarily unavailable. Please try again later.' };
  return { kind: 'service', code, message: message ?? 'Unable to complete your request. Please try again later.' };
}

function detailShapeError(): ProductDetailUiError { return { kind: 'shape', message: 'Unable to load product details. Please try again.' }; }
function isProductDetailUiError(error: unknown): error is ProductDetailUiError {
  return typeof error === 'object' && error !== null && 'kind' in error && 'message' in error;
}
function isProductDetail(value: unknown): value is ProductDetail {
  if (!isRecord(value) || !isRecord(value.product) || !isRecord(value.recommendations)) return false;
  const product = value.product;
  return typeof product.id === 'string'
    && typeof product.slug === 'string'
    && typeof product.name === 'string'
    && typeof product.defaultVariantId === 'string'
    && Array.isArray(product.images)
    && Array.isArray(product.description)
    && Array.isArray(product.features)
    && Array.isArray(product.shippingInformation)
    && Array.isArray(product.additionalInformation)
    && Array.isArray(product.variants)
    && product.variants.length > 0
    && typeof value.selectedVariantId === 'string'
    && Array.isArray(value.recommendations.related)
    && Array.isArray(value.recommendations.accessories)
    && Array.isArray(value.recommendations.brandProducts)
    && Array.isArray(value.recommendations.featured);
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
