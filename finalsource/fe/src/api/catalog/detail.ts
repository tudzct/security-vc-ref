import { httpClient } from '../httpClient';
import type { ApiSuccess } from '../types';

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  colorHex: string | null;
  price: number;
  compareAtPrice: number | null;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK';
  maxQuantity: number;
  images: ProductImage[];
  specifications: Array<{ label: string; value: string }>;
}

export interface ProductDetailCard {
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

export interface ProductDetailsPayload {
  product: {
    id: string;
    slug: string;
    name: string;
    brand: { slug: string; name: string };
    category: { slug: string; name: string };
    currency: 'USD';
    ratingAverage: number | null;
    reviewCount: number;
    images: ProductImage[];
    description: string[];
    features: string[];
    shippingInformation: Array<{ label: string; value: string }>;
    additionalInformation: Array<{ label: string; value: string }>;
    defaultVariantId: string;
    variants: ProductVariant[];
  };
  selectedVariantId: string;
  recommendations: {
    related: ProductDetailCard[];
    accessories: ProductDetailCard[];
    brandProducts: ProductDetailCard[];
    featured: ProductDetailCard[];
  };
}

export async function getProductDetails(
  slug: string,
  variant: string | null,
  signal: AbortSignal,
): Promise<ProductDetailsPayload> {
  const response = await httpClient.get<ApiSuccess<ProductDetailsPayload>>(
    '/v1/products/' + encodeURIComponent(slug),
    { params: variant ? { variant } : undefined, signal },
  );
  if (response.data.success !== true || !response.data.data?.product) {
    throw new Error('Unexpected product details response');
  }
  return response.data.data;
}
