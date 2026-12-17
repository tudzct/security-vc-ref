import { HttpException, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import { HistoryQuery, historyError } from './browsing-history.contract';

const pageSize = 20;
const capacity = 200;
const dayMilliseconds = 86_400_000;
const cleanupBatchSize = 50;

type State = { enabled: boolean; revision: number };
type Clock = { timestamp: string; date: string; cutoff: string };
type EntryRow = { id: string; viewDate: string; lastViewedAt: string; productId: string; savedName: string; savedImageUrl: string | null };
type CatalogRow = { id: string; slug: string; name: string; imageUrl: string | null; price: string; compareAtPrice: string | null; currency: string; ratingAverage: string | null; reviewCount: string | number; badge: string | null };

function clock(): Clock {
  const now = new Date();
  const iso = now.toISOString();
  return {
    timestamp: iso.slice(0, -1).replace('T', ' '),
    date: iso.slice(0, 10),
    cutoff: new Date(now.getTime() - 29 * dayMilliseconds).toISOString().slice(0, 10),
  };
}

function projectProduct(row: CatalogRow) {
  const cents = (value: string) => Math.round(Number(value) * 100);
  const price = cents(row.price);
  const compare = row.compareAtPrice === null ? null : cents(row.compareAtPrice);
  return {
    id: row.id, slug: row.slug, name: row.name, imageUrl: row.imageUrl ?? '',
    price, compareAtPrice: compare !== null && compare > price ? compare : null,
    currency: row.currency, ratingAverage: row.ratingAverage === null ? null : Number(row.ratingAverage),
    reviewCount: Number(row.reviewCount), badge: row.badge,
  };
}

@Injectable()
export class BrowsingHistoryService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BrowsingHistoryService.name);
  private cleanupTimer: NodeJS.Timeout | undefined;
  private destroyed = false;

  constructor(private readonly database: DataSource) {}

  onModuleInit(): void {
    this.scheduleCleanup(0);
  }

  onModuleDestroy(): void {
    this.destroyed = true;
    clearTimeout(this.cleanupTimer);
  }

  private scheduleCleanup(delay: number): void {
    if (this.destroyed) return;
    this.cleanupTimer = setTimeout(() => {
      void this.cleanInactiveAccounts()
        .catch(() => this.logger.warn('browsing_history.expiry_failed'))
        .finally(() => this.scheduleCleanup(dayMilliseconds - (Date.now() % dayMilliseconds)));
    }, delay);
    this.cleanupTimer.unref();
  }

  private async transaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    try {
      return await this.database.transaction('READ COMMITTED', operation);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw historyError('HISTORY_UNAVAILABLE');
    }
  }

  private async lockAccount(manager: EntityManager, owner: string, activeOnly = true): Promise<boolean> {
    const rows = await manager.query<Array<{ status: string; verified: number | string }>>(
      'SELECT status, email_verified_at IS NOT NULL AS verified FROM users WHERE id = ? FOR UPDATE', [owner],
    );
    const account = rows[0];
    return !!account && (!activeOnly || (account.status === 'ACTIVE' && Number(account.verified) === 1));
  }

  private async state(manager: EntityManager, owner: string): Promise<State> {
    const rows = await manager.query<Array<{ enabled: number; revision: string | number }>>(
      'SELECT enabled, revision FROM browsing_history_states WHERE user_id = ?', [owner],
    );
    const current = rows[0];
    return current ? { enabled: Number(current.enabled) === 1, revision: Number(current.revision) } : { enabled: true, revision: 0 };
  }

  private async advance(manager: EntityManager, owner: string, current: State, enabled: boolean, time: Clock): Promise<State> {
    if (!Number.isSafeInteger(current.revision) || current.revision >= Number.MAX_SAFE_INTEGER) {
      throw historyError('HISTORY_UNAVAILABLE');
    }
    const revision = current.revision + 1;
    await manager.query(
      `INSERT INTO browsing_history_states (id, user_id, enabled, revision, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?) AS new_state
       ON DUPLICATE KEY UPDATE enabled = new_state.enabled, revision = new_state.revision, updated_at = new_state.updated_at`,
      [randomUUID(), owner, Number(enabled), revision, time.timestamp, time.timestamp],
    );
    return { enabled, revision };
  }

  private async expire(manager: EntityManager, owner: string, time: Clock): Promise<boolean> {
    const result = await manager.query<{ affectedRows: number }>(
      'DELETE FROM browsing_history_entries WHERE user_id = ? AND view_date < ?', [owner, time.cutoff],
    );
    return result.affectedRows > 0;
  }

  private async trimCapacity(manager: EntityManager, owner: string): Promise<void> {
    const [count] = await manager.query<Array<{ total: string | number }>>(
      'SELECT COUNT(*) AS total FROM browsing_history_entries WHERE user_id = ?', [owner],
    );
    const overflow = Number(count.total) - capacity;
    if (overflow > 0) {
      await manager.query(
        'DELETE FROM browsing_history_entries WHERE user_id = ? ORDER BY last_viewed_at ASC, id ASC LIMIT ?',
        [owner, overflow],
      );
    }
  }

  private async catalog(manager: EntityManager, productIds: string[]): Promise<Map<string, CatalogRow>> {
    if (!productIds.length) return new Map();
    try {
      const rows = await manager
        .createQueryBuilder()
        .select(['p.id AS id', 'p.slug AS slug', 'p.name AS name', 'v.price AS price',
          'v.compare_at_price AS compareAtPrice', 'p.currency AS currency',
          'p.rating_average AS ratingAverage', 'p.review_count AS reviewCount', 'p.badge AS badge'])
        .addSelect(`COALESCE(
          (SELECT i.url FROM catalog_product_images i WHERE i.product_id = p.id AND i.variant_id = v.id ORDER BY i.display_order, i.id LIMIT 1),
          (SELECT i.url FROM catalog_product_images i WHERE i.product_id = p.id AND i.variant_id IS NULL ORDER BY i.display_order, i.id LIMIT 1),
          p.image_url)`, 'imageUrl')
        .from('catalog_products', 'p')
        .innerJoin('catalog_brands', 'b', 'b.id = p.brand_id')
        .innerJoin('catalog_categories', 'c', 'c.id = p.category_id')
        .innerJoin('catalog_product_variants', 'v', 'v.id = p.default_variant_id AND v.product_id = p.id AND v.publication_status = :published')
        .where('p.publication_status = :published AND p.id IN (:...ids)', { published: 'PUBLISHED', ids: productIds })
        .getRawMany<CatalogRow>();
      return new Map(rows.map(row => [row.id, row]));
    } catch {
      throw historyError('CATALOG_UNAVAILABLE');
    }
  }

  async read(owner: string, query: HistoryQuery) {
    const snapshot = await this.transaction(async manager => {
      if (!await this.lockAccount(manager, owner)) throw historyError('UNAUTHENTICATED');
      const time = clock();
      let current = await this.state(manager, owner);
      if (await this.expire(manager, owner, time)) {
        current = await this.advance(manager, owner, current, current.enabled, time);
      }
      if (query.revision !== undefined && query.revision !== BigInt(current.revision)) return null;
      const rows = await manager.query<EntryRow[]>(
        `SELECT id, DATE_FORMAT(view_date, '%Y-%m-%d') AS viewDate,
           CONCAT(DATE_FORMAT(last_viewed_at, '%Y-%m-%dT%H:%i:%s.'), LEFT(DATE_FORMAT(last_viewed_at, '%f'), 3), 'Z') AS lastViewedAt,
           product_id AS productId, saved_name AS savedName, saved_image_url AS savedImageUrl
         FROM browsing_history_entries WHERE user_id = ?
         ORDER BY last_viewed_at DESC, id DESC LIMIT ?`, [owner, capacity],
      );
      const needle = query.q.toLowerCase();
      const matching = rows.filter(row => (!query.date || row.viewDate === query.date) &&
        (!needle || row.savedName.toLowerCase().includes(needle)));
      const offset = (query.page - 1n) * BigInt(pageSize);
      const entries = offset < BigInt(matching.length) ? matching.slice(Number(offset), Number(offset) + pageSize) : [];
      return { ...current, entries, totalItems: matching.length, hasMore: offset + BigInt(pageSize) < BigInt(matching.length) };
    });
    if (snapshot === null) throw historyError('HISTORY_CHANGED');
    const products = await this.catalog(this.database.manager, [...new Set(snapshot.entries.map(entry => entry.productId))]);
    const entries = snapshot.entries.map(entry => {
      const product = products.get(entry.productId);
      return { ...entry, product: product ? projectProduct(product) : null };
    });
    return { ...snapshot, timeZone: 'UTC', page: Number(query.page), pageSize, entries };
  }

  async preference(owner: string, enabled: boolean): Promise<State> {
    return this.transaction(async manager => {
      if (!await this.lockAccount(manager, owner)) throw historyError('UNAUTHENTICATED');
      const current = await this.state(manager, owner);
      return current.enabled === enabled ? current : this.advance(manager, owner, current, enabled, clock());
    });
  }

  async record(owner: string, productId: string): Promise<boolean> {
    return this.transaction(async manager => {
      if (!await this.lockAccount(manager, owner)) throw historyError('UNAUTHENTICATED');
      const current = await this.state(manager, owner);
      if (!current.enabled) return false;
      const time = clock();
      const products = await this.catalog(manager, [productId]);
      const product = products.get(productId);
      if (!product) throw historyError('PRODUCT_NOT_FOUND');
      await this.expire(manager, owner, time);
      await manager.query(
        `INSERT INTO browsing_history_entries (id, user_id, product_id, view_date, last_viewed_at, saved_name, saved_image_url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) AS new_entry
         ON DUPLICATE KEY UPDATE last_viewed_at = new_entry.last_viewed_at, saved_name = new_entry.saved_name,
           saved_image_url = new_entry.saved_image_url, updated_at = new_entry.updated_at`,
        [randomUUID(), owner, productId, time.date, time.timestamp, product.name, product.imageUrl, time.timestamp, time.timestamp],
      );
      await this.trimCapacity(manager, owner);
      await this.advance(manager, owner, current, true, time);
      return true;
    });
  }

  private async cleanInactiveAccounts(): Promise<void> {
    const cutoff = clock().cutoff;
    let after = '';
    while (!this.destroyed) {
      const owners = await this.database.query<Array<{ userId: string }>>(
        `SELECT DISTINCT user_id AS userId FROM browsing_history_entries
         WHERE view_date < ? AND user_id > ? ORDER BY user_id LIMIT ?`, [cutoff, after, cleanupBatchSize],
      );
      if (!owners.length) return;
      for (const { userId } of owners) {
        if (this.destroyed) return;
        await this.transaction(async manager => {
          if (!await this.lockAccount(manager, userId, false)) return;
          const time = clock();
          if (!await this.expire(manager, userId, time)) return;
          const current = await this.state(manager, userId);
          await this.advance(manager, userId, current, current.enabled, time);
        });
        after = userId;
      }
    }
  }
}
