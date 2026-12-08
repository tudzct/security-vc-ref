import { ConflictException, HttpException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';

type Row = Record<string, string | number | Date | null>;

@Injectable()
export class ComparisonService {
  constructor(private readonly data: DataSource) {}

  private hash(token: string): Buffer { return createHash('sha256').update(token).digest(); }
  private async list(manager: EntityManager, token: string, lock = false): Promise<Row | undefined> {
    return (await manager.query<Row[]>(`SELECT id, expires_at FROM comparisons WHERE browser_token_hash=?${lock ? ' FOR UPDATE' : ''}`, [this.hash(token)]))[0];
  }
  private expired(row: Row | undefined): boolean { return !row || new Date(String(row.expires_at)).getTime() <= Date.now(); }
  private async items(manager: EntityManager, id: Row['id']): Promise<Row[]> {
    return manager.query<Row[]>('SELECT id,variant_id,product_id,product_slug,product_name,color,size,memory,storage,image_url,position FROM comparison_items WHERE comparison_id=? ORDER BY position', [id]);
  }
  private async catalog(manager: EntityManager, id: string): Promise<Row | undefined> {
    try {
      return (await manager.query<Row[]>(`SELECT v.id,v.product_id,v.color,v.size,v.memory,v.storage,v.price,v.availability,v.model,v.weight,
        v.publication_status AS variant_status,p.publication_status AS product_status,p.slug,p.name,p.rating_average,p.review_count,p.seller_name,b.name AS brand_name,
        COALESCE((SELECT i.url FROM catalog_product_images i WHERE i.variant_id=v.id ORDER BY i.display_order,i.id LIMIT 1),
        (SELECT i.url FROM catalog_product_images i WHERE i.product_id=p.id AND i.variant_id IS NULL ORDER BY i.display_order,i.id LIMIT 1),p.image_url) AS image_url
        FROM catalog_product_variants v JOIN catalog_products p ON p.id=v.product_id JOIN catalog_brands b ON b.id=p.brand_id WHERE v.id=?`, [id]))[0];
    } catch { throw new ServiceUnavailableException({ code: 'CATALOG_UNAVAILABLE', message: 'The product catalog is temporarily unavailable. Please try again later.' }); }
  }
  private published(row: Row | undefined): row is Row { return !!row && row.variant_status === 'PUBLISHED' && row.product_status === 'PUBLISHED'; }
  async read(token: string | undefined): Promise<object> {
    if (!token) return { itemCount: 0, items: [] };
    try {
      return await this.data.transaction('REPEATABLE READ', async (manager) => {
        const list = await this.list(manager, token);
        if (!list || this.expired(list)) return { itemCount: 0, items: [] };
        const entries = await this.items(manager, list.id);
        const items = [];
        for (const saved of entries) {
          const current = await this.catalog(manager, String(saved.variant_id));
          const available = this.published(current);
          if (available && current.availability !== 'IN_STOCK' && current.availability !== 'OUT_OF_STOCK') throw new ServiceUnavailableException({ code: 'CATALOG_UNAVAILABLE', message: 'The product catalog is temporarily unavailable. Please try again later.' });
          const row = available ? current : saved;
          items.push({ variantId: saved.variant_id, productId: row.product_id, slug: available ? row.slug : row.product_slug,
            name: available ? row.name : row.product_name, options: { color: row.color, size: row.size, memory: row.memory, storage: row.storage },
            imageUrl: row.image_url, currency: 'USD', price: available ? Math.round(Number(row.price) * 100) : null,
            status: available ? row.availability : 'UNAVAILABLE', ratingAverage: available && row.rating_average !== null ? Number(row.rating_average) : null,
            reviewCount: available ? Number(row.review_count) : null, sellerName: available ? row.seller_name : null,
            brandName: available ? row.brand_name : null, model: available ? row.model : null,
            size: available ? row.size : null, weight: available ? row.weight : null });
        }
        return { itemCount: items.length, items };
      });
    } catch (error) { if (error instanceof HttpException) throw error; throw new ServiceUnavailableException({ code: 'COMPARISON_UNAVAILABLE', message: 'Product comparison is temporarily unavailable. Please try again later.' }); }
  }
  async mutate(token: string, variantId: string, included: boolean): Promise<object> {
    try {
      return await this.data.transaction('READ COMMITTED', async (manager) => {
        await manager.query('INSERT INTO comparisons (id,browser_token_hash,expires_at,created_at,updated_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY),UTC_TIMESTAMP(3),UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE id=id', [randomUUID(), this.hash(token)]);
        const list = await this.list(manager, token, true);
        if (!list) throw new Error('Comparison unavailable');
        if (this.expired(list)) await manager.query('DELETE FROM comparison_items WHERE comparison_id=?', [list.id]);
        const entries = await this.items(manager, list.id);
        const found = entries.find((item) => String(item.variant_id).toLowerCase() === variantId);
        if (included && !found) {
          const item = await this.catalog(manager, variantId);
          if (!this.published(item)) throw new NotFoundException({ code: 'VARIANT_NOT_FOUND', message: 'This product configuration is not available.' });
          if (entries.length >= 3) throw new ConflictException({ code: 'COMPARISON_LIMIT_REACHED', message: 'You can compare at most 3 product configurations. Remove one before adding another.' });
          const position = entries.length ? Math.max(...entries.map((entry) => Number(entry.position))) + 1 : 0;
          if (!Number.isSafeInteger(position)) throw new Error('Comparison position exhausted');
          await manager.query(`INSERT INTO comparison_items (id,comparison_id,variant_id,product_id,product_slug,product_name,color,size,memory,storage,image_url,position,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3))`, [randomUUID(), list.id, item.id, item.product_id, item.slug, item.name, item.color, item.size, item.memory, item.storage, item.image_url, position]);
        } else if (!included && found) await manager.query('DELETE FROM comparison_items WHERE comparison_id=? AND variant_id=?', [list.id, variantId]);
        await manager.query('UPDATE comparisons SET expires_at=DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY),updated_at=UTC_TIMESTAMP(3) WHERE id=?', [list.id]);
        return { variantId, included, itemCount: entries.length + (included && !found ? 1 : !included && found ? -1 : 0) };
      });
    } catch (error) { if (error instanceof HttpException) throw error; throw new ServiceUnavailableException({ code: 'COMPARISON_UNAVAILABLE', message: 'Product comparison is temporarily unavailable. Please try again later.' }); }
  }
}
