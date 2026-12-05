import { httpClient } from './httpClient';
import type { CatalogProduct } from './catalog';

export type Picture = { id: string; url: string; alt: string };
export type ItemPair = { label: string; value: string };
export type Variant = { id: string; sku: string; options: Record<'color' | 'size' | 'memory' | 'storage', string | null>; colorHex: string | null; price: number; compareAtPrice: number | null; availability: 'IN_STOCK' | 'OUT_OF_STOCK'; maxQuantity: number; images: Picture[]; specifications: ItemPair[] };
export type ProductDetail = { product: { id: string; slug: string; name: string; brand: { slug: string; name: string }; category: { slug: string; name: string }; currency: string; ratingAverage: number | null; reviewCount: number; images: Picture[]; description: string[]; features: string[]; shippingInformation: ItemPair[]; additionalInformation: ItemPair[]; defaultVariantId: string; variants: Variant[] }; selectedVariantId: string; recommendations: { related: CatalogProduct[]; accessories: CatalogProduct[]; brandProducts: CatalogProduct[]; featured: CatalogProduct[] } };
export async function loadProductDetail(slug: string, query: string, signal: AbortSignal): Promise<ProductDetail> {
  const response = await httpClient.get<{ success: boolean; data: ProductDetail }>(`/v1/products/${encodeURIComponent(slug)}${query ? `?${query}` : ''}`, { signal });
  const value = response.data?.data;
  if (!response.data?.success || !value?.product || !Array.isArray(value.product.variants) || !value.product.variants.some((x) => x.id === value.selectedVariantId)) throw new Error('Invalid product response');
  return value;
}
