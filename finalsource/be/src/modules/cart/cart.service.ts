import { BadRequestException, ConflictException, HttpException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';

type Row = Record<string, string | number | null | Date>;
type ItemInput = { variantId: string; quantity: number };
type Mutation = { expectedRevision: number; items?: ItemInput[]; variantId?: string; quantity?: number };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const failValidation = (): never => { throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' }); };
const conflict = (code: string, message: string): never => { throw new ConflictException({ code, message }); };
const changed = (): never => conflict('CART_CHANGED', 'Your cart changed. Review it before trying again.');
const unavailable = (): never => { throw new NotFoundException({ code: 'VARIANT_NOT_FOUND', message: 'This product configuration is not available.' }); };
const quantityUnavailable = (): never => conflict('QUANTITY_UNAVAILABLE', 'The requested quantity is not available. Review your cart.');
const limit = (): never => conflict('CART_LIMIT_REACHED', 'Your cart can contain at most 50 product configurations.');
const emptyCart = () => ({ revision: 0, currency: 'USD', items: [], itemCount: 0, totals: { subtotal: 0, discount: 0, shipping: null, tax: null, estimatedTotal: 0, isFinal: false }, eligibleForCheckout: false });
const integer = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const keys = (v: Record<string, unknown>, expected: string[]): boolean => Object.keys(v).length === expected.length && expected.every((x) => Object.hasOwn(v, x));
const isItem = (v: unknown): v is ItemInput => object(v) && keys(v, ['variantId', 'quantity']) && typeof v.variantId === 'string' && uuid.test(v.variantId) && integer(v.quantity, 1, 99);
const cents = (v: string | number | Date | null): number => { if (v instanceof Date || v === null) throw new Error('Invalid catalog price'); return Math.round(Number(v) * 100); };

@Injectable()
export class CartService {
  constructor(private readonly data: DataSource) {}

  validate(body: unknown, mode: 'add' | 'replace'): Mutation {
    if (!object(body) || !integer(body.expectedRevision, 0, Number.MAX_SAFE_INTEGER)) return failValidation();
    if (mode === 'add') {
      if (!keys(body, ['variantId', 'quantity', 'expectedRevision']) || typeof body.variantId !== 'string' || !uuid.test(body.variantId) || !integer(body.quantity, 1, 99)) return failValidation();
      return { variantId: body.variantId, quantity: body.quantity, expectedRevision: body.expectedRevision };
    }
    if (!keys(body, ['items', 'expectedRevision']) || !Array.isArray(body.items) || body.items.length > 50 || !body.items.every(isItem)) return failValidation();
    const items = body.items as ItemInput[];
    if (new Set(items.map((item) => item.variantId.toLowerCase())).size !== items.length) return failValidation();
    return { expectedRevision: body.expectedRevision, items };
  }

  private digest(token: string): Buffer { return createHash('sha256').update(token).digest(); }
  private async cart(m: EntityManager, token: string, lock = false): Promise<Row | undefined> {
    const rows = await m.query<Row[]>(`SELECT id,revision,expires_at FROM shopping_carts WHERE browser_token_hash=?${lock ? ' FOR UPDATE' : ''}`, [this.digest(token)]);
    return rows[0];
  }
  private expired(row: Row | undefined): boolean { return !row || new Date(String(row.expires_at)).getTime() <= Date.now(); }
  private async catalog(m: EntityManager, id: string): Promise<Row | undefined> {
    try {
      const rows = await m.query<Row[]>(`SELECT v.id,v.product_id,v.color,v.size,v.memory,v.storage,v.price,v.compare_at_price,LEAST(v.max_quantity,v.available_inventory) AS max_quantity,
      v.publication_status AS variant_status,p.publication_status AS product_status,p.slug,p.name,
      COALESCE((SELECT i.url FROM catalog_product_images i WHERE i.variant_id=v.id ORDER BY i.display_order,i.id LIMIT 1),
      (SELECT i.url FROM catalog_product_images i WHERE i.product_id=p.id AND i.variant_id IS NULL ORDER BY i.display_order,i.id LIMIT 1),p.image_url) AS image_url
      FROM catalog_product_variants v JOIN catalog_products p ON p.id=v.product_id WHERE v.id=?`, [id]);
      return rows[0];
    } catch { throw new ServiceUnavailableException({ code: 'CATALOG_UNAVAILABLE', message: 'The product catalog is temporarily unavailable. Please try again later.' }); }
  }
  private published(v: Row | undefined): v is Row { return !!v && v.variant_status === 'PUBLISHED' && v.product_status === 'PUBLISHED'; }
  private async response(m: EntityManager, row: Row): Promise<object> {
    const stored = await m.query<Row[]>('SELECT * FROM shopping_cart_items WHERE shopping_cart_id=? ORDER BY position', [row.id]);
    const items = [];
    for (const line of stored) {
      const v = await this.catalog(m, String(line.variant_id));
      const published = this.published(v);
      const max = published ? Number(v.max_quantity) : 0;
      const quantity = Number(line.quantity);
      const status = !published ? 'UNAVAILABLE' : max === 0 ? 'OUT_OF_STOCK' : quantity > max ? 'QUANTITY_EXCEEDED' : 'AVAILABLE';
      const unitPrice = published ? cents(v.price) : null;
      const compareAtPrice = published && v.compare_at_price !== null ? cents(v.compare_at_price) : null;
      items.push({ variantId: line.variant_id, productId: published ? v.product_id : line.product_id, slug: published ? v.slug : line.product_slug, name: published ? v.name : line.product_name,
        options: { color: published ? v.color : line.color, size: published ? v.size : line.size, memory: published ? v.memory : line.memory, storage: published ? v.storage : line.storage },
        imageUrl: published ? v.image_url : line.image_url, quantity, maxQuantity: max, status, unitPrice, compareAtPrice, lineTotal: unitPrice === null ? null : unitPrice * quantity });
    }
    const subtotal = items.some((item) => item.lineTotal === null) ? null : items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
    return { revision: Number(row.revision), currency: 'USD', items, itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      totals: { subtotal, discount: 0, shipping: null, tax: null, estimatedTotal: subtotal, isFinal: false }, eligibleForCheckout: items.length > 0 && items.every((item) => item.status === 'AVAILABLE') };
  }
  async read(token: string): Promise<object> {
    try {
      return await this.data.transaction('REPEATABLE READ', async (m) => {
        const row = await this.cart(m, token);
        return !row || this.expired(row) ? emptyCart() : this.response(m, row);
      });
    } catch (error) { if (error instanceof HttpException) throw error; throw new ServiceUnavailableException({ code: 'CART_UNAVAILABLE', message: 'Your cart is temporarily unavailable. Please try again later.' }); }
  }
  async mutate(token: string, input: Mutation, mode: 'add' | 'replace'): Promise<object> {
    try { return await this.data.transaction('READ COMMITTED', async (m) => {
      let row = await this.cart(m, token, true);
      if (this.expired(row)) {
        if (input.expectedRevision !== 0) return changed();
        if (row) await m.query('DELETE FROM shopping_carts WHERE id=?', [row.id]);
        const id = randomUUID();
        await m.query('INSERT INTO shopping_carts (id,browser_token_hash,revision,expires_at,created_at,updated_at) VALUES (?,?,0,DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY),UTC_TIMESTAMP(3),UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE id=id', [id, this.digest(token)]);
        row = await this.cart(m, token, true);
      }
      if (!row || Number(row.revision) !== input.expectedRevision) return changed();
      const existing = await m.query<Row[]>('SELECT * FROM shopping_cart_items WHERE shopping_cart_id=? ORDER BY position FOR UPDATE', [row.id]);
      if (mode === 'add') {
        const v = await this.catalog(m, String(input.variantId));
        if (!this.published(v)) return unavailable();
        const old = existing.find((item) => item.variant_id === input.variantId);
        const next = Number(old?.quantity ?? 0) + Number(input.quantity);
        if (next > 99 || next > Number(v.max_quantity)) return quantityUnavailable();
        if (!old && existing.length >= 50) return limit();
        if (old) await m.query('UPDATE shopping_cart_items SET quantity=?,updated_at=UTC_TIMESTAMP(3) WHERE id=?', [next, old.id]);
        else await m.query(`INSERT INTO shopping_cart_items (id,shopping_cart_id,variant_id,product_id,product_slug,product_name,color,size,memory,storage,image_url,quantity,position,created_at,updated_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3))`, [randomUUID(), row.id, v.id, v.product_id, v.slug, v.name, v.color, v.size, v.memory, v.storage, v.image_url, next, existing.length ? Math.max(...existing.map((x) => Number(x.position))) + 1 : 0]);
      } else {
        const wanted = input.items ?? [];
        for (const item of wanted) {
          if (!existing.some((old) => old.variant_id === item.variantId)) return failValidation();
          const v = await this.catalog(m, item.variantId);
          if (!this.published(v)) return unavailable();
          if (item.quantity > Number(v.max_quantity)) return quantityUnavailable();
        }
        for (const old of existing) {
          const item = wanted.find((x) => x.variantId === old.variant_id);
          if (item) await m.query('UPDATE shopping_cart_items SET quantity=?,updated_at=UTC_TIMESTAMP(3) WHERE id=?', [item.quantity, old.id]);
          else await m.query('DELETE FROM shopping_cart_items WHERE id=?', [old.id]);
        }
      }
      if (Number(row.revision) >= Number.MAX_SAFE_INTEGER) return changed();
      await m.query('UPDATE shopping_carts SET revision=revision+1,expires_at=DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY),updated_at=UTC_TIMESTAMP(3) WHERE id=?', [row.id]);
      row.revision = Number(row.revision) + 1;
      return this.response(m, row);
    }); } catch (error) { if (error instanceof HttpException) throw error; throw new ServiceUnavailableException({ code: 'CART_UNAVAILABLE', message: 'Your cart is temporarily unavailable. Please try again later.' }); }
  }
}
