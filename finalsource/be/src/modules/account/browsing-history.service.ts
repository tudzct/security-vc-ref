import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In, QueryFailedError, Repository, SelectQueryBuilder } from 'typeorm';
import { AuthHttpException } from '../auth/auth-error';
import { SessionAuthService } from '../auth/session-auth.service';
import { ProductEntity } from '../catalog/entities/product.entity';
import { browsingHistoryError, BrowsingHistoryHttpException } from './browsing-history-error';
import { BrowsingHistoryQueryDto } from './dto/browsing-history.dto';
import { BrowsingHistoryEntryEntity } from './entities/browsing-history-entry.entity';
import { BrowsingHistoryStateEntity } from './entities/browsing-history-state.entity';

const pageSize = 20;
const dailyCapacity = 200;
const maximumRevision = 0xffffffff;

interface CurrentProductSummary {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly imageUrl: string;
  readonly price: number;
  readonly compareAtPrice: number | null;
  readonly currency: 'USD';
  readonly ratingAverage: number | null;
  readonly reviewCount: number;
  readonly badge: string | null;
}

interface HistoryEntryPayload {
  readonly id: string;
  readonly viewDate: string;
  readonly lastViewedAt: string;
  readonly productId: string;
  readonly savedName: string;
  readonly savedImageUrl: string | null;
  readonly product: CurrentProductSummary | null;
}

export interface HistoryPagePayload {
  readonly enabled: boolean;
  readonly revision: number;
  readonly timeZone: 'UTC';
  readonly page: number;
  readonly pageSize: 20;
  readonly totalItems: number;
  readonly hasMore: boolean;
  readonly entries: readonly HistoryEntryPayload[];
}

class CatalogLookupFailure extends Error {}

@Injectable()
export class BrowsingHistoryService {
  private readonly logger = new Logger('BrowsingHistorySecurityEvent');

  constructor(
    @InjectRepository(BrowsingHistoryEntryEntity) private readonly entries: Repository<BrowsingHistoryEntryEntity>,
    private readonly dataSource: DataSource,
    private readonly sessions: SessionAuthService,
  ) {}

  async getHistory(token: string | null, query: BrowsingHistoryQueryDto): Promise<HistoryPagePayload> {
    const customerId = await this.resolveCustomerId(token);
    this.assertQuerySemantics(query);
    try {
      const snapshot = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const state = await this.lockState(manager, customerId);
        await this.cleanupExpired(manager, state, this.utcDate(new Date()), true);
        if (query.page > 1 && query.revision !== state.revision) throw browsingHistoryError.changed();
        const builder = this.historyQuery(manager, customerId, query);
        const totalItems = await builder.getCount();
        const rows = await this.historyQuery(manager, customerId, query)
          .orderBy('entry.lastViewedAt', 'DESC').addOrderBy('entry.id', 'DESC')
          .skip((query.page - 1) * pageSize).take(pageSize).getMany();
        return { state, totalItems, rows };
      });
      const products = await this.currentProducts(snapshot.rows.map((entry) => entry.productId));
      const productById = new Map(products.map((product) => [product.id, product]));
      this.record('HISTORY_READ', 'SUCCESS');
      return {
        enabled: snapshot.state.enabled,
        revision: snapshot.state.revision,
        timeZone: 'UTC',
        page: query.page,
        pageSize,
        totalItems: snapshot.totalItems,
        hasMore: query.page * pageSize < snapshot.totalItems,
        entries: snapshot.rows.map((entry) => ({
          id: entry.id,
          viewDate: entry.viewDate,
          lastViewedAt: entry.lastViewedAt.toISOString(),
          productId: entry.productId,
          savedName: entry.savedName,
          savedImageUrl: entry.savedImageUrl,
          product: productById.get(entry.productId) ?? null,
        })),
      };
    } catch (error: unknown) {
      if (error instanceof BrowsingHistoryHttpException) {
        this.record('HISTORY_READ', error.code === 'HISTORY_CHANGED' ? 'REJECTED' : 'FAILED', error.code);
        throw error;
      }
      if (error instanceof CatalogLookupFailure) {
        this.record('HISTORY_READ', 'FAILED', 'CATALOG_UNAVAILABLE');
        throw browsingHistoryError.catalogUnavailable();
      }
      this.record('HISTORY_READ', 'FAILED', 'HISTORY_UNAVAILABLE');
      throw browsingHistoryError.unavailable();
    }
  }

  async setPreference(token: string | null, enabled: boolean): Promise<{ enabled: boolean; revision: number }> {
    const customerId = await this.resolveCustomerId(token);
    try {
      const state = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const locked = await this.lockState(manager, customerId);
        if (locked.enabled !== enabled) {
          this.advanceRevision(locked);
          locked.enabled = enabled;
          await manager.getRepository(BrowsingHistoryStateEntity).save(locked);
        }
        return locked;
      });
      this.record('PREFERENCE_WRITE', 'SUCCESS', enabled ? 'ENABLED' : 'DISABLED');
      return { enabled: state.enabled, revision: state.revision };
    } catch (error: unknown) {
      if (error instanceof BrowsingHistoryHttpException) throw error;
      this.record('PREFERENCE_WRITE', 'FAILED', 'HISTORY_UNAVAILABLE');
      throw browsingHistoryError.unavailable();
    }
  }

  async recordView(token: string | null, productId: string): Promise<{ recorded: boolean }> {
    const customerId = await this.resolveCustomerId(token);
    try {
      const recorded = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const state = await this.lockState(manager, customerId);
        if (!state.enabled) return false;
        let product: ProductEntity | null;
        try {
          product = await manager.getRepository(ProductEntity).createQueryBuilder('product')
            .where('product.id = :productId AND product.publicationStatus = :status', { productId, status: 'PUBLISHED' })
            .getOne();
        } catch { throw new CatalogLookupFailure(); }
        if (!product) throw browsingHistoryError.productNotFound();
        const now = new Date();
        const today = this.utcDate(now);
        await this.cleanupExpired(manager, state, today, false);
        const repository = manager.getRepository(BrowsingHistoryEntryEntity);
        let entry = await repository.createQueryBuilder('entry')
          .where('entry.customerId = :customerId AND entry.productId = :productId AND entry.viewDate = :today', { customerId, productId, today })
          .setLock('pessimistic_write').getOne();
        entry ??= repository.create({ id: randomUUID(), customerId, productId, viewDate: today });
        entry.lastViewedAt = now;
        entry.savedName = product.name;
        entry.savedImageUrl = product.imageUrl || null;
        await repository.save(entry);
        const orderedEntries = await repository.createQueryBuilder('entry').select(['entry.id'])
          .where('entry.customerId = :customerId AND entry.viewDate = :today', { customerId, today })
          .orderBy('entry.lastViewedAt', 'DESC').addOrderBy('entry.id', 'DESC').take(dailyCapacity + 1).getMany();
        const overflow = orderedEntries.slice(dailyCapacity);
        if (overflow.length > 0) await repository.delete({ id: In(overflow.map((item) => item.id)), customerId });
        this.advanceRevision(state);
        await manager.getRepository(BrowsingHistoryStateEntity).save(state);
        return true;
      });
      this.record('VIEW_RECORD', 'SUCCESS', recorded ? 'RECORDED' : 'DISABLED');
      return { recorded };
    } catch (error: unknown) {
      if (error instanceof BrowsingHistoryHttpException) {
        this.record('VIEW_RECORD', error.code === 'PRODUCT_NOT_FOUND' ? 'REJECTED' : 'FAILED', error.code);
        throw error;
      }
      if (error instanceof CatalogLookupFailure) {
        this.record('VIEW_RECORD', 'FAILED', 'CATALOG_UNAVAILABLE');
        throw browsingHistoryError.catalogUnavailable();
      }
      this.record('VIEW_RECORD', 'FAILED', 'HISTORY_UNAVAILABLE');
      throw browsingHistoryError.unavailable();
    }
  }

  private async resolveCustomerId(token: string | null): Promise<string> {
    try { return await this.sessions.resolveCustomerId(token); }
    catch (error: unknown) {
      if (error instanceof AuthHttpException && error.code === 'UNAUTHENTICATED') throw browsingHistoryError.unauthenticated();
      throw browsingHistoryError.unavailable();
    }
  }

  private assertQuerySemantics(query: BrowsingHistoryQueryDto): void {
    const errors: Record<string, string[]> = {};
    if (query.page === 1 && query.revision !== undefined) errors.revision = ['Revision is not accepted for page 1.'];
    if (query.page > 1 && query.revision === undefined) errors.revision = ['Revision is required after page 1.'];
    if (query.q !== undefined && [...query.q].length > 100) errors.q = ['Search must contain at most 100 characters.'];
    if (query.date !== undefined && !this.validDate(query.date)) errors.date = ['Enter a valid date as YYYY-MM-DD.'];
    if (Object.keys(errors).length > 0) throw browsingHistoryError.validation(errors);
  }

  private async lockState(manager: EntityManager, customerId: string): Promise<BrowsingHistoryStateEntity> {
    const repository = manager.getRepository(BrowsingHistoryStateEntity);
    try {
      await repository.insert({ customerId, enabled: true, revision: 0 });
    } catch (error: unknown) {
      if (!this.isDuplicate(error)) throw error;
    }
    const state = await repository.createQueryBuilder('state').where('state.customerId = :customerId', { customerId })
      .setLock('pessimistic_write').getOne();
    if (!state) throw browsingHistoryError.unavailable();
    return state;
  }

  private async cleanupExpired(manager: EntityManager, state: BrowsingHistoryStateEntity, today: string, advance: boolean): Promise<void> {
    const cutoff = new Date(`${today}T00:00:00.000Z`);
    cutoff.setUTCDate(cutoff.getUTCDate() - 29);
    const result = await manager.getRepository(BrowsingHistoryEntryEntity).createQueryBuilder().delete()
      .where('customer_id = :customerId AND view_date < :cutoff', { customerId: state.customerId, cutoff: this.utcDate(cutoff) }).execute();
    if (advance && (result.affected ?? 0) > 0) {
      this.advanceRevision(state);
      await manager.getRepository(BrowsingHistoryStateEntity).save(state);
    }
  }

  private historyQuery(manager: EntityManager, customerId: string, query: BrowsingHistoryQueryDto): SelectQueryBuilder<BrowsingHistoryEntryEntity> {
    const builder = manager.getRepository(BrowsingHistoryEntryEntity).createQueryBuilder('entry')
      .where('entry.customerId = :customerId', { customerId });
    if (query.q) builder.andWhere('entry.savedName LIKE :q', { q: `%${this.escapeLike(query.q)}%` });
    if (query.date) builder.andWhere('entry.viewDate = :date', { date: query.date });
    return builder;
  }

  private async currentProducts(productIds: readonly string[]): Promise<CurrentProductSummary[]> {
    const ids = [...new Set(productIds)];
    if (ids.length === 0) return [];
    let products: ProductEntity[];
    try {
      products = await this.dataSource.getRepository(ProductEntity).createQueryBuilder('product')
        .where('product.id IN (:...ids) AND product.publicationStatus = :status', { ids, status: 'PUBLISHED' }).getMany();
    } catch { throw new CatalogLookupFailure(); }
    return products.map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
      price: Number(product.priceCents),
      compareAtPrice: product.compareAtPriceCents === null ? null : Number(product.compareAtPriceCents),
      currency: product.currency,
      ratingAverage: product.ratingAverage === null ? null : Number(product.ratingAverage),
      reviewCount: product.reviewCount,
      badge: product.badge,
    }));
  }

  private advanceRevision(state: BrowsingHistoryStateEntity): void {
    if (state.revision >= maximumRevision) throw browsingHistoryError.unavailable();
    state.revision += 1;
  }

  private validDate(value: string): boolean {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && this.utcDate(parsed) === value;
  }

  private utcDate(value: Date): string { return value.toISOString().slice(0, 10); }
  private escapeLike(value: string): string { return value.replace(/[\\%_]/g, (character) => `\\${character}`); }
  private isDuplicate(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'code' in driverError && driverError.code === 'ER_DUP_ENTRY';
  }
  private record(event: 'HISTORY_READ' | 'PREFERENCE_WRITE' | 'VIEW_RECORD', outcome: 'SUCCESS' | 'REJECTED' | 'FAILED', reason?: string): void {
    this.logger.log(JSON.stringify({ event, outcome, ...(reason ? { reason } : {}) }));
  }
}
