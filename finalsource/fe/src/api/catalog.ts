import { httpClient } from './httpClient';

export interface CatalogOption {
  slug: string;
  name: string;
}

export interface CatalogFilterOptions {
  currency: 'USD';
  categories: CatalogOption[];
  brands: CatalogOption[];
  tags: CatalogOption[];
  priceRange: { min: number; max: number } | null;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  compareAtPrice: number | null;
  currency: 'USD';
  ratingAverage: number | null;
  reviewCount: number;
  badge: string | null;
}

export interface CatalogQuery {
  q?: string;
  category?: string;
  brand: string[];
  tag: string[];
  minPrice?: string;
  maxPrice?: string;
  rating?: '5';
  sort: 'popular' | 'price_asc' | 'price_desc' | 'newest';
  page: number;
}

export interface CatalogResults {
  items: CatalogProduct[];
  pagination: {
    page: number;
    pageSize: 24;
    totalItems: number;
    totalPages: number;
  };
}

export interface ProductDetailImage { id: string; url: string; alt: string }
export interface ProductDetailLabelValue { label: string; value: string }
export interface ProductDetailVariant {
  id: string;
  sku: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  colorHex: string | null;
  price: number;
  compareAtPrice: number | null;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK';
  maxQuantity: number;
  images: ProductDetailImage[];
  specifications: ProductDetailLabelValue[];
}
export interface ProductDetails {
  product: {
    id: string; slug: string; name: string; brand: CatalogOption; category: CatalogOption;
    currency: 'USD'; ratingAverage: number | null; reviewCount: number; images: ProductDetailImage[];
    description: string[]; features: string[]; shippingInformation: ProductDetailLabelValue[];
    additionalInformation: ProductDetailLabelValue[]; defaultVariantId: string; variants: ProductDetailVariant[];
  };
  selectedVariantId: string;
  recommendations: {
    related: CatalogProduct[]; accessories: CatalogProduct[]; brandProducts: CatalogProduct[]; featured: CatalogProduct[];
  };
}

interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export async function getCatalogFilters(signal: AbortSignal): Promise<CatalogFilterOptions> {
  const response = await httpClient.get<ApiSuccess<CatalogFilterOptions>>('/v1/catalog/filters', { signal });
  return response.data.data;
}

export async function getCatalogProducts(query: CatalogQuery, signal: AbortSignal): Promise<CatalogResults> {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  query.brand.forEach((slug) => params.append('brand', slug));
  query.tag.forEach((slug) => params.append('tag', slug));
  if (query.minPrice) params.set('minPrice', query.minPrice);
  if (query.maxPrice) params.set('maxPrice', query.maxPrice);
  if (query.rating) params.set('rating', query.rating);
  params.set('sort', query.sort);
  params.set('page', String(query.page));
  const response = await httpClient.get<ApiSuccess<CatalogResults>>('/v1/products', { params, signal });
  return response.data.data;
}

export async function getProductDetails(slug: string, variantId: string | null, signal: AbortSignal): Promise<ProductDetails> {
  const params = new URLSearchParams();
  if (variantId) params.set('variant', variantId);
  const response = await httpClient.get<ApiSuccess<ProductDetails>>(`/v1/products/${encodeURIComponent(slug)}`, { params, signal });
  return response.data.data;
}
