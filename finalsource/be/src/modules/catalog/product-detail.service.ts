import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';

type Row = Record<string, string | number | null>;
const validation = (field: string, detail: string): never => { throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors: { [field]: [detail] } }); };
const missing = (variant = false): never => { throw new NotFoundException({ code: variant ? 'VARIANT_NOT_FOUND' : 'PRODUCT_NOT_FOUND', message: variant ? 'This product configuration is not available.' : 'This product is not available.' }); };
const cents = (value: string | number | null): number => Math.round(Number(value) * 100);
const image = (r: Row) => ({ id: r.id, url: r.url, alt: r.alt });
const pair = (r: Row) => ({ label: r.label, value: r.value });

@Injectable()
export class ProductDetailService {
  constructor(private readonly data: DataSource) {}

  async detail(slug: string, search: URLSearchParams): Promise<object> {
    if (slug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) validation('slug', 'Enter a valid product slug.');
    for (const key of search.keys()) if (key !== 'variant') validation(key, 'Unknown query parameter.');
    const requested = search.getAll('variant');
    if (requested.length > 1 || (requested.length === 1 && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requested[0]))) validation('variant', 'Variant must be a valid UUID.');
    try {
      return await this.data.transaction('REPEATABLE READ', async (m) => {
        const products = await m.query<Row[]>(`SELECT p.id,p.slug,p.name,p.currency,p.rating_average,p.review_count,p.default_variant_id,
          b.slug AS brand_slug,b.name AS brand_name,c.slug AS category_slug,c.name AS category_name
          FROM catalog_products p JOIN catalog_brands b ON b.id=p.brand_id JOIN catalog_categories c ON c.id=p.category_id
          WHERE p.slug=? AND p.publication_status='PUBLISHED'`, [slug]);
        const p = products[0]; if (!p || !p.default_variant_id) return missing();
        const variants = await m.query<Row[]>(`SELECT id,sku,color,size,memory,storage,color_hex,price,compare_at_price,availability,LEAST(max_quantity,available_inventory) AS max_quantity
          FROM catalog_product_variants WHERE product_id=? AND publication_status='PUBLISHED' ORDER BY display_order,id`, [p.id]);
        if (!variants.some((v) => v.id === p.default_variant_id)) return missing();
        const selected = requested[0] ?? String(p.default_variant_id);
        if (!variants.some((v) => v.id === selected)) return missing(true);
        const images = await m.query<Row[]>('SELECT id,variant_id,url,alt FROM catalog_product_images WHERE product_id=? ORDER BY display_order,id', [p.id]);
        const content = await m.query<Row[]>('SELECT section,variant_id,label,value FROM catalog_product_content WHERE product_id=? ORDER BY display_order,id', [p.id]);
        const recommendations = await m.query<Row[]>(`SELECT r.group_name,p.id,p.slug,p.name,COALESCE((SELECT i.url FROM catalog_product_images i WHERE i.product_id=p.id AND i.variant_id=v.id ORDER BY i.display_order,i.id LIMIT 1),(SELECT i.url FROM catalog_product_images i WHERE i.product_id=p.id AND i.variant_id IS NULL ORDER BY i.display_order,i.id LIMIT 1),p.image_url) AS image_url, COALESCE(v.price,p.price) AS price, CASE WHEN v.id IS NULL THEN p.compare_at_price ELSE v.compare_at_price END AS compare_at_price,p.currency,p.rating_average,p.review_count,p.badge
          FROM catalog_product_recommendations r JOIN catalog_products p ON p.id=r.recommended_product_id LEFT JOIN catalog_product_variants v ON v.id=p.default_variant_id AND v.product_id=p.id AND v.publication_status='PUBLISHED'
          WHERE r.product_id=? AND p.publication_status='PUBLISHED' ORDER BY r.group_name,r.display_order,p.id`, [p.id]);
        const group = (name: string) => recommendations.filter((r) => r.group_name === name).slice(0, 3).map((r) => ({ id: r.id, slug: r.slug, name: r.name, imageUrl: r.image_url ?? '', price: cents(r.price), compareAtPrice: r.compare_at_price !== null && Number(r.compare_at_price) > Number(r.price) ? cents(r.compare_at_price) : null, currency: r.currency, ratingAverage: r.rating_average === null ? null : Number(r.rating_average), reviewCount: Number(r.review_count), badge: r.badge }));
        return { message: 'Product details retrieved.', data: { product: {
          id: p.id, slug: p.slug, name: p.name, brand: { slug: p.brand_slug, name: p.brand_name }, category: { slug: p.category_slug, name: p.category_name }, currency: p.currency,
          ratingAverage: p.rating_average === null ? null : Number(p.rating_average), reviewCount: Number(p.review_count),
          images: images.filter((x) => x.variant_id === null).map(image), description: content.filter((x) => x.section === 'DESCRIPTION').map((x) => x.value),
          features: content.filter((x) => x.section === 'FEATURE').map((x) => x.value), shippingInformation: content.filter((x) => x.section === 'SHIPPING').map(pair),
          additionalInformation: content.filter((x) => x.section === 'ADDITIONAL').map(pair), defaultVariantId: p.default_variant_id,
          variants: variants.map((v) => ({ id: v.id, sku: v.sku, options: { color: v.color, size: v.size, memory: v.memory, storage: v.storage }, colorHex: v.color_hex,
            price: cents(v.price), compareAtPrice: v.compare_at_price === null ? null : cents(v.compare_at_price), availability: v.availability, maxQuantity: Number(v.max_quantity),
            images: images.filter((x) => x.variant_id === v.id).map(image), specifications: content.filter((x) => x.section === 'SPECIFICATION' && x.variant_id === v.id).map(pair) }))
        }, selectedVariantId: selected, recommendations: { related: group('RELATED'), accessories: group('ACCESSORIES'), brandProducts: group('BRAND_PRODUCTS'), featured: group('FEATURED') } } };
      });
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined;
      if (typeof code === 'string' && ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ENOTFOUND', 'EAI_AGAIN'].includes(code)) throw new ServiceUnavailableException({ code: 'CATALOG_UNAVAILABLE', message: 'The product catalog is temporarily unavailable. Please try again later.' });
      throw error;
    }
  }
}
