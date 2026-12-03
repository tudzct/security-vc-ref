import { HttpException, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { Product } from '../catalog/entities/product.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { BrowsingHistoryError, historyError } from './browsing-history-error';
import { BrowsingHistoryQueryDto } from './dto/browsing-history-query.dto';
import { BrowsingHistoryEntry } from './entities/browsing-history-entry.entity';
import { BrowsingHistoryState } from './entities/browsing-history-state.entity';

const PAGE_SIZE = 20 as const;
const MAX_ENTRIES = 200;
const AUTH_MESSAGE = 'You must sign in to continue.';
const HISTORY_UNAVAILABLE = 'Browsing history is temporarily unavailable. Please try again later.';
const CATALOG_UNAVAILABLE = 'The product catalog is temporarily unavailable. Please try again later.';

interface ProductSummary {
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

interface HistoryEntryResponse {
  id: string;
  viewDate: string;
  lastViewedAt: string;
  productId: string;
  savedName: string;
  savedImageUrl: string | null;
  product: ProductSummary | null;
}

interface ParsedQuery {
  q?: string;
  date?: string;
  page: number;
  revision?: number;
}

@Injectable()
export class BrowsingHistoryService {
  private readonly logger = new Logger(BrowsingHistoryService.name);

  constructor(private readonly dataSource: DataSource, private readonly auth: AuthService) {}

  async getHistory(token: string | null, query: BrowsingHistoryQueryDto): Promise<{
    enabled: boolean;
    revision: number;
    timeZone: 'UTC';
    page: number;
    pageSize: 20;
    totalItems: number;
    hasMore: boolean;
    entries: HistoryEntryResponse[];
  }> {
    const customerId = await this.resolveCustomerId(token);
    const parsed = this.parseQuery(query);
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const state = await this.lockState(manager, customerId);
        const cleaned = await this.cleanupEntries(manager, customerId, new Date());
        if (cleaned) {
          state.revision += 1;
          await manager.getRepository(BrowsingHistoryState).save(state);
        }
        if (parsed.page === 1 && parsed.revision !== undefined) this.validationError('revision');
        if (parsed.page > 1 && parsed.revision === undefined) this.validationError('revision');
        if (parsed.page > 1 && parsed.revision !== state.revision) {
          throw historyError(409, 'HISTORY_CHANGED', 'Your browsing history changed. Reload to see the latest entries.');
        }

        const repository = manager.getRepository(BrowsingHistoryEntry);
        const builder = repository.createQueryBuilder('entry').where('entry.customerId = :customerId', { customerId });
        if (parsed.q) {
          const escaped = parsed.q.toLowerCase().replace(/[!%_]/g, (character) => `!${character}`);
          builder.andWhere("LOWER(entry.savedName) LIKE :phrase ESCAPE '!'", { phrase: `%${escaped}%` });
        }
        if (parsed.date) builder.andWhere('entry.viewDate = :viewDate', { viewDate: parsed.date });
        const totalItems = await builder.clone().getCount();
        const rows = totalItems === 0
          ? []
          : await builder.clone()
            .orderBy('entry.lastViewedAt', 'DESC')
            .addOrderBy('entry.id', 'DESC')
            .skip((parsed.page - 1) * PAGE_SIZE)
            .take(PAGE_SIZE)
            .getMany();
        const products = await this.findPublishedProducts(manager, rows.map((row) => row.productId));
        const productById = new Map(products.map((product) => [product.id, product]));
        return {
          enabled: state.enabled,
          revision: state.revision,
          timeZone: 'UTC' as const,
          page: parsed.page,
          pageSize: PAGE_SIZE,
          totalItems,
          hasMore: parsed.page * PAGE_SIZE < totalItems,
          entries: rows.map((row) => ({
            id: row.id,
            viewDate: row.viewDate,
            lastViewedAt: row.lastViewedAt.toISOString(),
            productId: row.productId,
            savedName: row.savedName,
            savedImageUrl: row.savedImageUrl,
            product: productById.get(row.productId) ?? null,
          })),
        };
      });
      this.logSecurityEvent('browsing_history.read', 'success');
      return result;
    } catch (error) {
      if (error instanceof BrowsingHistoryError) {
        if (error.code === 'HISTORY_CHANGED') this.logSecurityEvent('browsing_history.pagination_conflict', 'denied');
        throw error;
      }
      throw historyError(503, 'HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
    }
  }

  async setPreference(token: string | null, enabled: boolean): Promise<{ enabled: boolean; revision: number }> {
    const customerId = await this.resolveCustomerId(token);
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const state = await this.lockState(manager, customerId);
        if (state.enabled !== enabled) {
          state.enabled = enabled;
          state.revision += 1;
          await manager.getRepository(BrowsingHistoryState).save(state);
        }
        return { enabled: state.enabled, revision: state.revision };
      });
      this.logSecurityEvent('browsing_history.preference_update', 'success');
      return result;
    } catch (error) {
      if (error instanceof BrowsingHistoryError) throw error;
      throw historyError(503, 'HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
    }
  }

  async recordProductView(token: string | null, productId: string): Promise<{ recorded: boolean }> {
    const customerId = await this.resolveCustomerId(token);
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const state = await this.lockState(manager, customerId);
        if (!state.enabled) return { recorded: false };

        const product = await manager.getRepository(Product).findOne({
          where: { id: productId, publicationStatus: 'PUBLISHED' },
        }).catch(() => {
          throw historyError(503, 'CATALOG_UNAVAILABLE', CATALOG_UNAVAILABLE);
        });
        const hasPublishedVariant = product
          ? await manager.getRepository(ProductVariant).exists({ where: { productId, publicationStatus: 'PUBLISHED' } }).catch(() => {
            throw historyError(503, 'CATALOG_UNAVAILABLE', CATALOG_UNAVAILABLE);
          })
          : false;
        if (!product || !hasPublishedVariant) {
          throw historyError(404, 'PRODUCT_NOT_FOUND', 'This product is not available.');
        }

        const now = new Date();
        const viewDate = now.toISOString().slice(0, 10);
        const repository = manager.getRepository(BrowsingHistoryEntry);
        const existing = await repository.findOne({ where: { customerId, productId, viewDate } });
        const entry = existing ?? repository.create({ id: randomUUID(), customerId, productId, viewDate });
        entry.lastViewedAt = now;
        entry.savedName = product.name;
        entry.savedImageUrl = product.imageUrl || null;
        await repository.save(entry);
        await this.cleanupEntries(manager, customerId, now);
        state.revision += 1;
        await manager.getRepository(BrowsingHistoryState).save(state);
        return { recorded: true };
      });
      this.logSecurityEvent('browsing_history.record_view', result.recorded ? 'success' : 'skipped');
      return result;
    } catch (error) {
      if (error instanceof BrowsingHistoryError) throw error;
      throw historyError(503, 'HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
    }
  }

  private async resolveCustomerId(token: string | null): Promise<string> {
    try {
      const session = await this.auth.readSession(token);
      const user = session.data.user;
      if (typeof user !== 'object' || user === null || typeof (user as { id?: unknown }).id !== 'string') {
        throw historyError(401, 'UNAUTHENTICATED', AUTH_MESSAGE);
      }
      return (user as { id: string }).id;
    } catch (error) {
      if (error instanceof BrowsingHistoryError) {
        if (error.code === 'UNAUTHENTICATED') this.logSecurityEvent('browsing_history.authentication', 'denied');
        throw error;
      }
      if (error instanceof HttpException && error.getStatus() === 401) {
        this.logSecurityEvent('browsing_history.authentication', 'denied');
        throw historyError(401, 'UNAUTHENTICATED', AUTH_MESSAGE);
      }
      throw historyError(503, 'HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
    }
  }

  private logSecurityEvent(event: string, outcome: 'success' | 'denied' | 'skipped'): void {
    this.logger.log(JSON.stringify({ event, outcome }));
  }

  private async lockState(manager: EntityManager, customerId: string): Promise<BrowsingHistoryState> {
    const repository = manager.getRepository(BrowsingHistoryState);
    await repository.createQueryBuilder().insert().values({ customerId, enabled: true, revision: 0 }).orIgnore().execute();
    const state = await repository.createQueryBuilder('state')
      .setLock('pessimistic_write')
      .where('state.customerId = :customerId', { customerId })
      .getOne();
    if (!state) throw historyError(503, 'HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
    return state;
  }

  private async cleanupEntries(manager: EntityManager, customerId: string, now: Date): Promise<boolean> {
    const entries = manager.getRepository(BrowsingHistoryEntry);
    const cutoff = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29)).toISOString().slice(0, 10);
    const expired = await entries.createQueryBuilder().delete()
      .where('customer_id = :customerId AND view_date < :cutoff', { customerId, cutoff })
      .execute();
    let changed = (expired.affected ?? 0) > 0;
    const count = await entries.count({ where: { customerId } });
    if (count > MAX_ENTRIES) {
      const oldest = await entries.find({
        select: { id: true },
        where: { customerId },
        order: { lastViewedAt: 'ASC', id: 'ASC' },
        take: count - MAX_ENTRIES,
      });
      if (oldest.length) {
        await entries.delete({ customerId, id: In(oldest.map((entry) => entry.id)) });
        changed = true;
      }
    }
    return changed;
  }

  private async findPublishedProducts(manager: EntityManager, productIds: string[]): Promise<ProductSummary[]> {
    const ids = [...new Set(productIds)];
    if (ids.length === 0) return [];
    try {
      const products = await manager.getRepository(Product).find({ where: { id: In(ids), publicationStatus: 'PUBLISHED' } });
      return products.map((product) => {
        const price = Number(product.priceCents);
        const compareAtPrice = product.compareAtPriceCents === null ? null : Number(product.compareAtPriceCents);
        if (!Number.isSafeInteger(price) || (compareAtPrice !== null && !Number.isSafeInteger(compareAtPrice))) {
          throw historyError(503, 'CATALOG_UNAVAILABLE', CATALOG_UNAVAILABLE);
        }
        return {
          id: product.id,
          slug: product.slug,
          name: product.name,
          imageUrl: product.imageUrl,
          price,
          compareAtPrice,
          currency: 'USD',
          ratingAverage: product.reviewCount === 0 ? null : Number(product.ratingSum) / product.reviewCount,
          reviewCount: product.reviewCount,
          badge: product.badge,
        };
      });
    } catch (error) {
      if (error instanceof BrowsingHistoryError) throw error;
      throw historyError(503, 'CATALOG_UNAVAILABLE', CATALOG_UNAVAILABLE);
    }
  }

  private parseQuery(query: BrowsingHistoryQueryDto): ParsedQuery {
    const q = query.q?.trim();
    if (q && Array.from(q).length > 100) this.validationError('q');
    if (query.date !== undefined && !this.isCalendarDate(query.date)) this.validationError('date');
    const page = query.page === undefined ? 1 : Number(query.page);
    const revision = query.revision === undefined ? undefined : Number(query.revision);
    if (!Number.isSafeInteger(page) || page < 1 || page > Number.MAX_SAFE_INTEGER / PAGE_SIZE) this.validationError('page');
    if (revision !== undefined && (!Number.isSafeInteger(revision) || revision < 0)) this.validationError('revision');
    return { ...(q ? { q } : {}), ...(query.date ? { date: query.date } : {}), page, ...(revision !== undefined ? { revision } : {}) };
  }

  private isCalendarDate(value: string): boolean {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }

  private validationError(field: string): never {
    throw historyError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', { [field]: ['Please correct this field.'] });
  }
}
