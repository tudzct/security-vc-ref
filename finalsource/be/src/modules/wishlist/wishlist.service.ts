import { ConflictException, HttpException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';

type Row = Record<string, string | number | Date | null>;
@Injectable()
export class WishlistService {
  constructor(private readonly data: DataSource) {}
  private hash(token: string): Buffer { return createHash('sha256').update(token).digest(); }
  private async list(m: EntityManager, token: string, lock = false): Promise<Row | undefined> {
    return (await m.query<Row[]>(`SELECT id, expires_at FROM wishlists WHERE browser_token_hash=?${lock ? ' FOR UPDATE' : ''}`, [this.hash(token)]))[0];
  }
  private expired(row: Row | undefined): boolean { return !row || new Date(String(row.expires_at)).getTime() <= Date.now(); }
  private async catalog(m: EntityManager, id: string): Promise<Row | undefined> {
    try { return (await m.query<Row[]>(`SELECT v.id,v.product_id,v.color,v.size,v.memory,v.storage,v.price,v.compare_at_price,v.availability,
      v.publication_status AS variant_status,p.publication_status AS product_status,p.slug,p.name,
      COALESCE((SELECT i.url FROM catalog_product_images i WHERE i.variant_id=v.id ORDER BY i.display_order,i.id LIMIT 1),
      (SELECT i.url FROM catalog_product_images i WHERE i.product_id=p.id AND i.variant_id IS NULL ORDER BY i.display_order,i.id LIMIT 1),p.image_url) AS image_url
      FROM catalog_product_variants v JOIN catalog_products p ON p.id=v.product_id WHERE v.id=?`, [id]))[0]; }
    catch { throw new ServiceUnavailableException({ code: 'CATALOG_UNAVAILABLE', message: 'The product catalog is temporarily unavailable. Please try again later.' }); }
  }
  private published(row: Row | undefined): row is Row { return !!row && row.variant_status === 'PUBLISHED' && row.product_status === 'PUBLISHED'; }
  private async items(m: EntityManager, id: Row['id']): Promise<Row[]> { return m.query<Row[]>('SELECT * FROM wishlist_items WHERE wishlist_id=? ORDER BY position', [id]); }
  async read(token: string): Promise<object> {
    try { return await this.data.transaction('REPEATABLE READ', async (m) => {
      const list = await this.list(m, token); if (!list || this.expired(list)) return { itemCount: 0, items: [] };
      const entries = await this.items(m, list.id); const items = [];
      for (const old of entries) {
        const current = await this.catalog(m, String(old.variant_id)); const available = this.published(current); const row = available ? current : old;
        if (available && current.availability !== 'IN_STOCK' && current.availability !== 'OUT_OF_STOCK') throw new ServiceUnavailableException({ code: 'CATALOG_UNAVAILABLE', message: 'The product catalog is temporarily unavailable. Please try again later.' });
        const amount = (v: Row['price']) => v === null || v instanceof Date ? null : Math.round(Number(v) * 100);
        items.push({ variantId: old.variant_id, productId: available ? row.product_id : old.product_id, slug: available ? row.slug : old.product_slug,
          name: available ? row.name : old.product_name, options: { color: row.color, size: row.size, memory: row.memory, storage: row.storage },
          imageUrl: row.image_url, currency: 'USD', price: available ? amount(row.price) : null, compareAtPrice: available ? amount(row.compare_at_price) : null,
          status: available ? row.availability : 'UNAVAILABLE' });
      }
      return { itemCount: items.length, items };
    }); } catch (e) { if (e instanceof HttpException) throw e; throw new ServiceUnavailableException({ code: 'WISHLIST_UNAVAILABLE', message: 'Your wishlist is temporarily unavailable. Please try again later.' }); }
  }
  async mutate(token: string, variantId: string, saved: boolean): Promise<object> {
    try { return await this.data.transaction('READ COMMITTED', async (m) => {
      let list = await this.list(m, token, true);
      if (this.expired(list)) {
        if (list) await m.query('DELETE FROM wishlists WHERE id=?', [list.id]);
        await m.query('INSERT INTO wishlists (id,browser_token_hash,expires_at,created_at,updated_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY),UTC_TIMESTAMP(3),UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE id=id', [randomUUID(), this.hash(token)]);
        list = await this.list(m, token, true);
      }
      if (!list) throw new Error('Wishlist not available');
      const entries = await this.items(m, list.id); const found = entries.find((x) => String(x.variant_id).toLowerCase() === variantId);
      if (saved && !found) {
        const item = await this.catalog(m, variantId); if (!this.published(item)) throw new NotFoundException({ code: 'VARIANT_NOT_FOUND', message: 'This product configuration is not available.' });
        if (entries.length >= 50) throw new ConflictException({ code: 'WISHLIST_LIMIT_REACHED', message: 'Your wishlist can contain at most 50 product configurations.' });
        const position = entries.length ? Math.max(...entries.map((x) => Number(x.position))) + 1 : 0;
        if (!Number.isSafeInteger(position)) throw new Error('Wishlist position exhausted');
        await m.query(`INSERT INTO wishlist_items (id,wishlist_id,variant_id,product_id,product_slug,product_name,color,size,memory,storage,image_url,position,created_at,updated_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3))`, [randomUUID(),list.id,item.id,item.product_id,item.slug,item.name,item.color,item.size,item.memory,item.storage,item.image_url,position]);
      } else if (!saved && found) await m.query('DELETE FROM wishlist_items WHERE wishlist_id=? AND variant_id=?', [list.id,variantId]);
      await m.query('UPDATE wishlists SET expires_at=DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY),updated_at=UTC_TIMESTAMP(3) WHERE id=?', [list.id]);
      return { variantId, saved, itemCount: entries.length + (saved && !found ? 1 : !saved && found ? -1 : 0) };
    }); } catch (e) { if (e instanceof HttpException) throw e; throw new ServiceUnavailableException({ code: 'WISHLIST_UNAVAILABLE', message: 'Your wishlist is temporarily unavailable. Please try again later.' }); }
  }
}
