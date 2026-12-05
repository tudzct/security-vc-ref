import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';

type Row = Record<string, string | number | null>;
type Option = { slug: string; name: string };
type Query = { q?: string; category?: string; brand: string[]; tag: string[]; minPrice?: number; maxPrice?: number; rating?: number; sort: string; page: number };
const bad = (field: string, message: string): never => { throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors: { [field]: [message] } }); };
const catalogFailure = (error: unknown): never => {
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined;
  if (typeof code === 'string' && ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ENOTFOUND', 'EAI_AGAIN'].includes(code)) throw new ServiceUnavailableException({ code: 'CATALOG_UNAVAILABLE', message: 'The product catalog is temporarily unavailable. Please try again later.' });
  throw error;
};

@Injectable()
export class CatalogService {
  constructor(private readonly data: DataSource) {}

  private parse(search: URLSearchParams): Query {
    const allowed = new Set(['q', 'category', 'brand', 'tag', 'minPrice', 'maxPrice', 'rating', 'sort', 'page']);
    for (const key of search.keys()) if (!allowed.has(key)) bad(key, 'Unknown query parameter.');
    const scalar = (key: string): string | undefined => { const all = search.getAll(key); if (all.length > 1) bad(key, 'Only one value is allowed.'); return all[0]; };
    const number = (key: string, min: number, max: number): number | undefined => {
      const value = scalar(key); if (value === undefined) return undefined;
      if (!/^(0|[1-9][0-9]*)$/.test(value)) return bad(key, 'Enter a valid integer.');
      const n = Number(value); if (!Number.isSafeInteger(n) || n < min || n > max) return bad(key, 'Value is outside the allowed range.'); return n;
    };
    const multi = (key: string): string[] => { const values = [...new Set(search.getAll(key))]; if (values.some((x) => !x || x.length > 120) || values.length > 20) bad(key, 'Invalid selection.'); return values; };
    const q = scalar('q')?.trim(); if (q && [...q].length > 100) bad('q', 'Search must be at most 100 characters.');
    const category = scalar('category'); if (category !== undefined && (!category || category.length > 120)) bad('category', 'Invalid category.');
    const minPrice = number('minPrice', 0, 100000000), maxPrice = number('maxPrice', 0, 100000000);
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) bad('maxPrice', 'Maximum price must be greater than or equal to minimum price.');
    const rating = number('rating', 5, 5), page = number('page', 1, 1000000) ?? 1;
    const sort = scalar('sort') ?? 'popular'; if (!['popular', 'price_asc', 'price_desc', 'newest'].includes(sort)) bad('sort', 'Invalid sort order.');
    return { q, category, brand: multi('brand'), tag: multi('tag'), minPrice, maxPrice, rating, sort, page };
  }

  private async options(table: 'catalog_categories' | 'catalog_brands' | 'catalog_tags'): Promise<Option[]> {
    return this.data.query<Option[]>(`SELECT slug, name FROM ${table} ORDER BY display_order, id`);
  }

  async filters(search: URLSearchParams): Promise<object> {
    if ([...search.keys()].length) bad([...search.keys()][0], 'Unknown query parameter.');
    try {
      const [categories, brands, tags, ranges] = await Promise.all([this.options('catalog_categories'), this.options('catalog_brands'), this.options('catalog_tags'), this.data.query<Row[]>("SELECT MIN(COALESCE(v.price,p.price)) AS min, MAX(COALESCE(v.price,p.price)) AS max FROM catalog_products p LEFT JOIN catalog_product_variants v ON v.id=p.default_variant_id AND v.product_id=p.id AND v.publication_status='PUBLISHED' WHERE p.publication_status = 'PUBLISHED'")]);
      const range = ranges[0];
      return { message: 'Catalog filters retrieved.', data: { currency: 'USD', categories, brands, tags, priceRange: range?.min === null ? null : { min: Math.round(Number(range?.min) * 100), max: Math.round(Number(range?.max) * 100) } } };
    } catch (error) { return catalogFailure(error); }
  }

  async products(search: URLSearchParams): Promise<object> {
    const q = this.parse(search);
    try {
      const [categories, brands, tags] = await Promise.all([this.options('catalog_categories'), this.options('catalog_brands'), this.options('catalog_tags')]);
      if (q.category && !categories.some((x) => x.slug === q.category)) bad('category', 'Unknown category.');
      if (q.brand.some((x) => !brands.some((b) => b.slug === x))) bad('brand', 'Unknown brand.');
      if (q.tag.some((x) => !tags.some((t) => t.slug === x))) bad('tag', 'Unknown tag.');
      const clauses = ["p.publication_status = 'PUBLISHED'"], params: (string | number)[] = [];
      if (q.q) { clauses.push("(LOWER(p.name) LIKE ? ESCAPE '!' OR LOWER(p.sku) LIKE ? ESCAPE '!')"); const term = `%${q.q.toLowerCase().replace(/[!%_]/g, '!$&')}%`; params.push(term, term); }
      if (q.category) { clauses.push('c.slug = ?'); params.push(q.category); }
      if (q.brand.length) { clauses.push(`b.slug IN (${q.brand.map(() => '?').join(',')})`); params.push(...q.brand); }
      if (q.tag.length) { clauses.push(`EXISTS (SELECT 1 FROM catalog_product_tags pt JOIN catalog_tags t ON t.id = pt.tag_id WHERE pt.product_id = p.id AND t.slug IN (${q.tag.map(() => '?').join(',')}))`); params.push(...q.tag); }
      if (q.minPrice !== undefined) { clauses.push('COALESCE(v.price,p.price) >= ?'); params.push((q.minPrice / 100).toFixed(2)); }
      if (q.maxPrice !== undefined) { clauses.push('COALESCE(v.price,p.price) <= ?'); params.push((q.maxPrice / 100).toFixed(2)); }
      if (q.rating) clauses.push('p.review_count > 0 AND p.rating_average = 5');
      const base = `FROM catalog_products p JOIN catalog_categories c ON c.id = p.category_id JOIN catalog_brands b ON b.id = p.brand_id LEFT JOIN catalog_product_variants v ON v.id=p.default_variant_id AND v.product_id=p.id AND v.publication_status='PUBLISHED' WHERE ${clauses.join(' AND ')}`;
      const order: Record<string, string> = { popular: 'p.popularity_score DESC', price_asc: 'COALESCE(v.price,p.price) ASC', price_desc: 'COALESCE(v.price,p.price) DESC', newest: 'p.published_at DESC' };
      return await this.data.transaction('REPEATABLE READ', async (manager) => {
        const counts = await manager.query<Row[]>(`SELECT COUNT(*) AS count ${base}`, params);
        const totalItems = Number(counts[0]?.count ?? 0), totalPages = Math.ceil(totalItems / 24), page = totalPages ? Math.min(q.page, totalPages) : 1;
        const rows = await manager.query<Row[]>(`SELECT p.id, p.slug, p.name, COALESCE((SELECT i.url FROM catalog_product_images i WHERE i.product_id=p.id AND i.variant_id=v.id ORDER BY i.display_order,i.id LIMIT 1),(SELECT i.url FROM catalog_product_images i WHERE i.product_id=p.id AND i.variant_id IS NULL ORDER BY i.display_order,i.id LIMIT 1),p.image_url) AS image_url, COALESCE(v.price,p.price) AS price, CASE WHEN v.id IS NULL THEN p.compare_at_price ELSE v.compare_at_price END AS compare_at_price, p.currency, p.rating_average, p.review_count, p.badge ${base} ORDER BY ${order[q.sort]}, p.id ASC LIMIT ? OFFSET ?`, [...params, 24, (page - 1) * 24]);
        const items = rows.map((p) => ({ id: p.id, slug: p.slug, name: p.name, imageUrl: p.image_url ?? '', price: Math.round(Number(p.price) * 100), compareAtPrice: p.compare_at_price !== null && Number(p.compare_at_price) > Number(p.price) ? Math.round(Number(p.compare_at_price) * 100) : null, currency: p.currency, ratingAverage: p.rating_average === null ? null : Number(p.rating_average), reviewCount: Number(p.review_count), badge: p.badge }));
        return { message: 'Products retrieved.', data: { items, pagination: { page, pageSize: 24, totalItems, totalPages } } };
      });
    } catch (error) { if (error instanceof BadRequestException) throw error; return catalogFailure(error); }
  }
}
