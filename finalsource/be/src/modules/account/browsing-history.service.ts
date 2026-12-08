import { BadRequestException, ConflictException, HttpException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { DataSource, type EntityManager, type SelectQueryBuilder } from 'typeorm';
import { CatalogService, type ProductCardResponse } from '../catalog/catalog.service';
import { AuthService } from '../auth/auth.service';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { CustomerBrowsingHistoryEntryEntity } from './entities/customer-browsing-history-entry.entity';
import { CustomerBrowsingHistoryPreferenceEntity } from './entities/customer-browsing-history-preference.entity';

const PAGE_SIZE = 20;
const RETENTION_DAYS = 30;
const MAX_ENTRIES = 200;
const MAX_REVISION = BigInt('18446744073709551615');

type HistoryQuery = { q?: string; date?: string; page: number; revision?: number };
type HistoryEntryView = {
  id: string;
  viewDate: string;
  lastViewedAt: string;
  productId: string;
  savedName: string;
  savedImageUrl: string | null;
  product: ProductCardResponse | null;
};
type HistoryPage = {
  enabled: boolean;
  revision: number;
  timeZone: 'UTC';
  page: number;
  pageSize: 20;
  totalItems: number;
  hasMore: boolean;
  entries: HistoryEntryView[];
};

function utcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addUtcDays(date: Date, days: number): Date {
  const value = new Date(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value;
}

function escapeLike(value: string): string {
  return value.replace(/[!%_]/g, (character) => `!${character}`);
}

function parseQuery(query: Record<string, unknown>): HistoryQuery {
  const allowed = new Set(['q', 'date', 'page', 'revision']);
  if (Object.keys(query).some((key) => !allowed.has(key)) || Object.values(query).some(Array.isArray)) {
    throw new BadRequestException('Please correct the highlighted fields.');
  }
  const readString = (key: string): string | undefined => {
    const value = query[key];
    if (value === undefined) return undefined;
    if (typeof value !== 'string') throw new BadRequestException('Please correct the highlighted fields.');
    return value;
  };
  const qValue = readString('q');
  const q = qValue?.trim();
  if (q !== undefined && Array.from(q).length > 100) throw new BadRequestException('Please correct the highlighted fields.');
  const date = readString('date');
  if (date !== undefined && date !== '') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00.000Z`)) || utcDate(new Date(`${date}T00:00:00.000Z`)) !== date) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
  }
  const pageText = readString('page');
  const page = pageText === undefined ? 1 : Number(pageText);
  if (!Number.isSafeInteger(page) || page < 1 || (pageText !== undefined && !/^\d+$/.test(pageText))) {
    throw new BadRequestException('Please correct the highlighted fields.');
  }
  const revisionText = readString('revision');
  const revision = revisionText === undefined ? undefined : Number(revisionText);
  if (revisionText !== undefined && (!/^\d+$/.test(revisionText) || !Number.isSafeInteger(revision) || (revision ?? -1) < 0)) {
    throw new BadRequestException('Please correct the highlighted fields.');
  }
  if ((page === 1 && revision !== undefined) || (page > 1 && revision === undefined)) {
    throw new BadRequestException('Please correct the highlighted fields.');
  }
  return { q: q || undefined, date: date || undefined, page, revision };
}

@Injectable()
export class BrowsingHistoryService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly authService: AuthService,
    private readonly catalogService: CatalogService,
  ) {}

  async getHistory(queryInput: Record<string, unknown>, request: Request, response: Response): Promise<{ message: string; data: HistoryPage }> {
    const query = parseQuery(queryInput);
    const authenticated = await this.authService.getAuthenticatedCustomer(request, response);
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const customer = await this.lockCustomer(manager, authenticated.id);
        const preference = await this.getPreference(manager, customer.id);
        const changed = await this.cleanup(manager, customer.id, new Date());
        if (changed) await this.advanceRevision(manager, preference);
        if (query.page > 1 && query.revision !== this.revisionNumber(preference.revision)) {
          throw new ConflictException('Your browsing history changed. Reload to see the latest entries.');
        }
        const builder = this.filteredEntries(manager, customer.id, query);
        const totalItems = await builder.clone().getCount();
        const entries = query.page > Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
          ? []
          : await builder.orderBy('entry.last_viewed_at', 'DESC').addOrderBy('entry.id', 'DESC').skip((query.page - 1) * PAGE_SIZE).take(PAGE_SIZE).getMany();
        return { preference, totalItems, entries };
      });
      const products = await this.catalogService.getPublishedProductSummariesByIds(result.entries.map((entry) => entry.productId));
      const entries: HistoryEntryView[] = result.entries.map((entry) => ({
        id: entry.id,
        viewDate: entry.viewDate,
        lastViewedAt: entry.lastViewedAt.toISOString(),
        productId: entry.productId,
        savedName: entry.savedName,
        savedImageUrl: entry.savedImageUrl,
        product: products.get(entry.productId) ?? null,
      }));
      return {
        message: 'Browsing history retrieved.',
        data: {
          enabled: result.preference.enabled,
          revision: this.revisionNumber(result.preference.revision),
          timeZone: 'UTC',
          page: query.page,
          pageSize: PAGE_SIZE,
          totalItems: result.totalItems,
          hasMore: query.page * PAGE_SIZE < result.totalItems,
          entries,
        },
      };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.historyUnavailable();
    }
  }

  async setPreference(enabled: boolean, request: Request, response: Response): Promise<{ message: string; data: { enabled: boolean; revision: number } }> {
    const authenticated = await this.authService.getAuthenticatedCustomer(request, response);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const customer = await this.lockCustomer(manager, authenticated.id);
        const preference = await this.getPreference(manager, customer.id);
        if (preference.enabled !== enabled) {
          preference.enabled = enabled;
          await this.advanceRevision(manager, preference);
        }
        return { message: 'Browsing history preference saved.', data: { enabled: preference.enabled, revision: this.revisionNumber(preference.revision) } };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.historyUnavailable();
    }
  }

  async recordView(productId: string, request: Request, response: Response): Promise<{ message: string; data: { recorded: boolean } }> {
    const authenticated = await this.authService.getAuthenticatedCustomer(request, response);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const customer = await this.lockCustomer(manager, authenticated.id);
        const preference = await this.getPreference(manager, customer.id);
        if (!preference.enabled) return { message: 'Product view processed.', data: { recorded: false } };

        const products = await this.catalogService.getPublishedProductSummariesByIds([productId]);
        const product = products.get(productId);
        if (!product) throw new NotFoundException('This product is not available.');
        const now = new Date();
        await this.cleanup(manager, customer.id, now);
        const repository = manager.getRepository(CustomerBrowsingHistoryEntryEntity);
        const viewDate = utcDate(now);
        const existing = await repository.createQueryBuilder('entry').setLock('pessimistic_write')
          .where('entry.customer_id = :customerId AND entry.product_id = :productId AND entry.view_date = :viewDate', { customerId: customer.id, productId, viewDate })
          .getOne();
        const entry = existing ?? repository.create({ id: randomUUID(), customerId: customer.id, productId, viewDate });
        entry.lastViewedAt = now;
        entry.savedName = product.name;
        entry.savedImageUrl = product.imageUrl || null;
        await repository.save(entry);
        await this.enforceCapacity(manager, customer.id);
        await this.advanceRevision(manager, preference);
        return { message: 'Product view processed.', data: { recorded: true } };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.historyUnavailable();
    }
  }

  private async lockCustomer(manager: EntityManager, customerId: string): Promise<CustomerEntity> {
    const customer = await manager.createQueryBuilder(CustomerEntity, 'customer').setLock('pessimistic_write')
      .where('customer.id = :customerId', { customerId }).getOne();
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) {
      throw new HttpException('You must sign in to continue.', 401);
    }
    return customer;
  }

  private async getPreference(manager: EntityManager, customerId: string): Promise<CustomerBrowsingHistoryPreferenceEntity> {
    const repository = manager.getRepository(CustomerBrowsingHistoryPreferenceEntity);
    let preference = await repository.createQueryBuilder('preference').setLock('pessimistic_write')
      .where('preference.customer_id = :customerId', { customerId }).getOne();
    if (!preference) {
      preference = repository.create({ id: randomUUID(), customerId, enabled: true, revision: '0' });
      await repository.save(preference);
    }
    return preference;
  }

  private filteredEntries(manager: EntityManager, customerId: string, query: HistoryQuery): SelectQueryBuilder<CustomerBrowsingHistoryEntryEntity> {
    const builder = manager.getRepository(CustomerBrowsingHistoryEntryEntity).createQueryBuilder('entry')
      .where('entry.customer_id = :customerId', { customerId });
    if (query.q) builder.andWhere("LOWER(entry.saved_name) LIKE :search ESCAPE '!'", { search: `%${escapeLike(query.q.toLocaleLowerCase())}%` });
    if (query.date) builder.andWhere('entry.view_date = :viewDate', { viewDate: query.date });
    return builder;
  }

  private async cleanup(manager: EntityManager, customerId: string, now: Date): Promise<boolean> {
    const repository = manager.getRepository(CustomerBrowsingHistoryEntryEntity);
    const cutoff = utcDate(addUtcDays(now, -(RETENTION_DAYS - 1)));
    const expired = await repository.createQueryBuilder().delete().where('customer_id = :customerId AND view_date < :cutoff', { customerId, cutoff }).execute();
    const capChanged = await this.enforceCapacity(manager, customerId);
    return (expired.affected ?? 0) > 0 || capChanged;
  }

  private async enforceCapacity(manager: EntityManager, customerId: string): Promise<boolean> {
    const repository = manager.getRepository(CustomerBrowsingHistoryEntryEntity);
    const count = await repository.count({ where: { customerId } });
    const excess = count - MAX_ENTRIES;
    if (excess <= 0) return false;
    const oldest = await repository.createQueryBuilder('entry').select('entry.id', 'id')
      .where('entry.customer_id = :customerId', { customerId }).orderBy('entry.last_viewed_at', 'ASC').addOrderBy('entry.id', 'ASC')
      .take(excess).getRawMany<{ id: string }>();
    if (oldest.length === 0) return false;
    await repository.delete(oldest.map((entry) => entry.id));
    return true;
  }

  private async advanceRevision(manager: EntityManager, preference: CustomerBrowsingHistoryPreferenceEntity): Promise<void> {
    const revision = BigInt(preference.revision);
    if (revision >= MAX_REVISION) throw this.historyUnavailable();
    preference.revision = (revision + 1n).toString();
    await manager.getRepository(CustomerBrowsingHistoryPreferenceEntity).save(preference);
  }

  private revisionNumber(value: string): number {
    const revision = Number(value);
    if (!Number.isSafeInteger(revision) || revision < 0) throw this.historyUnavailable();
    return revision;
  }

  private historyUnavailable(): ServiceUnavailableException {
    return new ServiceUnavailableException('Browsing history is temporarily unavailable. Please try again later.');
  }
}
