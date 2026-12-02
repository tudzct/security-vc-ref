import { httpClient } from '../httpClient';
import type { ApiSuccess } from '../types';
import type { FilterOptions, ProductQuery, ProductResults } from './types';

function readPayload<T>(body: ApiSuccess<T>): T {
  if (body.success !== true || body.data === null || body.data === undefined) {
    throw new Error('Unexpected catalog response');
  }
  return body.data;
}

export async function getCatalogFilters(signal: AbortSignal): Promise<FilterOptions> {
  const response = await httpClient.get<ApiSuccess<FilterOptions>>('/v1/catalog/filters', { signal });
  return readPayload(response.data);
}

export async function getProducts(query: ProductQuery, signal: AbortSignal): Promise<ProductResults> {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  query.brand.forEach((brand) => params.append('brand', brand));
  query.tag.forEach((tag) => params.append('tag', tag));
  if (query.minPrice !== undefined) params.set('minPrice', String(query.minPrice));
  if (query.maxPrice !== undefined) params.set('maxPrice', String(query.maxPrice));
  if (query.rating) params.set('rating', query.rating);
  if (query.sort !== 'popular') params.set('sort', query.sort);
  if (query.page !== 1) params.set('page', String(query.page));
  const response = await httpClient.get<ApiSuccess<ProductResults>>('/v1/products', { params, signal });
  return readPayload(response.data);
}
