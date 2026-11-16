import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In, LessThan, QueryFailedError, SelectQueryBuilder } from 'typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { AccountError } from './account-error';
import { BrowsingHistoryPreferenceDto, BrowsingHistoryQueryDto, RecordBrowsingHistoryViewDto } from './dto/browsing-history.dto';
import { CustomerBrowsingHistoryEntryEntity } from './entities/customer-browsing-history-entry.entity';
import { CustomerBrowsingHistoryPreferenceEntity } from './entities/customer-browsing-history-preference.entity';

const pageSize = 20;
const retainedEntryLimit = 200;
const retainedDateCount = 30;
const maxPage = 1_000_000;

interface ProductCardPayload {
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

interface HistoryEntryPayload {
  id: string;
  viewDate: string;
  lastViewedAt: string;
  productId: string;
  savedName: string;
  savedImageUrl: string | null;
  product: ProductCardPayload | null;
}

interface ReadState {
  enabled: boolean;
  revision: number;
  page: number;
  totalItems: number;
  rows: CustomerBrowsingHistoryEntryEntity[];
}

@Injectable()
export class BrowsingHistoryService {
  private readonly sessionHmacSecret: string;

  constructor(private readonly dataSource: DataSource, config: ConfigService) {
    this.sessionHmacSecret = config.getOrThrow<string>('app.sessionHmacSecret');
  }

  async read(credential: string | undefined, input: BrowsingHistoryQueryDto) {
    let state: ReadState;
    try {
      const query = this.normalizeQuery(input);
      state = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customer = await this.authenticatedCustomer(manager, credential);
        const preference = await this.lockPreference(manager, customer.id);
        if (await this.cleanup(manager, customer.id)) preference.revision = nextRevision(preference.revision);
        if (query.page > 1 && query.revision !== toRevision(preference.revision)) throw this.historyChanged();
        await manager.getRepository(CustomerBrowsingHistoryPreferenceEntity).save(preference);

        const builder = manager.getRepository(CustomerBrowsingHistoryEntryEntity)
          .createQueryBuilder('entry')
          .where('entry.customerId = :customerId', { customerId: customer.id });
        this.applyFilters(builder, query.q, query.date);
        const totalItems = await builder.getCount();
        const rows = await builder.orderBy('entry.lastViewedAt', 'DESC').addOrderBy('entry.id', 'DESC')
          .skip((query.page - 1) * pageSize).take(pageSize).getMany();
        return { enabled: preference.enabled, revision: toRevision(preference.revision), page: query.page, totalItems, rows };
      });
    } catch (error: unknown) {
      throw this.mapHistoryFailure(error);
    }

    let products: CatalogProductEntity[];
    try {
      const productIds = [...new Set(state.rows.map((row) => row.productId))];
      products = productIds.length === 0 ? [] : await this.dataSource.getRepository(CatalogProductEntity).find({
        where: { id: In(productIds), publicationStatus: 'PUBLISHED' },
      });
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) throw this.catalogUnavailable();
      throw this.internalError();
    }
    const currentProducts = new Map(products.map((product) => [product.id, toProductCard(product)]));
    const entries: HistoryEntryPayload[] = state.rows.map((row) => ({
      id: row.id,
      viewDate: row.viewDate,
      lastViewedAt: row.lastViewedAt.toISOString(),
      productId: row.productId,
      savedName: row.savedName,
      savedImageUrl: row.savedImageUrl,
      product: currentProducts.get(row.productId) ?? null,
    }));
    return {
      message: 'Browsing history retrieved.',
      data: {
        enabled: state.enabled,
        revision: state.revision,
        timeZone: 'UTC' as const,
        page: state.page,
        pageSize,
        totalItems: state.totalItems,
        hasMore: state.page * pageSize < state.totalItems,
        entries,
      },
    };
  }

  async setPreference(credential: string | undefined, input: BrowsingHistoryPreferenceDto) {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customer = await this.authenticatedCustomer(manager, credential);
        const preference = await this.lockPreference(manager, customer.id);
        if (preference.enabled !== input.enabled) {
          preference.enabled = input.enabled;
          preference.revision = nextRevision(preference.revision);
          await manager.getRepository(CustomerBrowsingHistoryPreferenceEntity).save(preference);
        }
        return {
          message: 'Browsing history preference saved.',
          data: { enabled: preference.enabled, revision: toRevision(preference.revision) },
        };
      });
    } catch (error: unknown) {
      throw this.mapHistoryFailure(error);
    }
  }

  async record(credential: string | undefined, input: RecordBrowsingHistoryViewDto) {
    let catalogOperation = false;
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customer = await this.authenticatedCustomer(manager, credential);
        const preference = await this.lockPreference(manager, customer.id);
        if (!preference.enabled) return { message: 'Product view processed.', data: { recorded: false } };

        catalogOperation = true;
        const product = await manager.getRepository(CatalogProductEntity).findOne({
          where: { id: input.productId, publicationStatus: 'PUBLISHED' },
        });
        catalogOperation = false;
        if (!product) throw new AccountError(HttpStatus.NOT_FOUND, 'PRODUCT_NOT_FOUND', 'This product is not available.');

        const now = new Date();
        const viewDate = now.toISOString().slice(0, 10);
        const repository = manager.getRepository(CustomerBrowsingHistoryEntryEntity);
        let entry = await repository.findOne({ where: { customerId: customer.id, productId: product.id, viewDate } });
        if (!entry) entry = repository.create({ id: randomUUID(), customerId: customer.id, productId: product.id, viewDate });
        entry.lastViewedAt = now;
        entry.savedName = product.name;
        entry.savedImageUrl = product.imageUrl || null;
        await repository.save(entry);
        await this.cleanup(manager, customer.id);
        preference.revision = nextRevision(preference.revision);
        await manager.getRepository(CustomerBrowsingHistoryPreferenceEntity).save(preference);
        return { message: 'Product view processed.', data: { recorded: true } };
      });
    } catch (error: unknown) {
      if (catalogOperation && error instanceof QueryFailedError) throw this.catalogUnavailable();
      throw this.mapHistoryFailure(error);
    }
  }

  private normalizeQuery(input: BrowsingHistoryQueryDto): { q?: string; date?: string; page: number; revision?: number } {
    const q = input.q?.trim() || undefined;
    if (q && Array.from(q).length > 100) this.invalid();
    const date = input.date;
    if (date && !isCalendarDate(date)) this.invalid();
    const page = input.page === undefined ? 1 : Number(input.page);
    if (!Number.isSafeInteger(page) || page < 1 || page > maxPage) this.invalid();
    const revision = input.revision === undefined ? undefined : Number(input.revision);
    if (revision !== undefined && (!Number.isSafeInteger(revision) || revision < 0)) this.invalid();
    if ((page === 1 && revision !== undefined) || (page > 1 && revision === undefined)) this.invalid();
    return { q, date, page, revision };
  }

  private applyFilters(builder: SelectQueryBuilder<CustomerBrowsingHistoryEntryEntity>, q?: string, date?: string): void {
    if (q) builder.andWhere('LOWER(entry.savedName) LIKE :phrase', { phrase: `%${escapeLike(q.toLowerCase())}%` });
    if (date) builder.andWhere('entry.viewDate = :date', { date });
  }

  private async authenticatedCustomer(manager: EntityManager, credential: string | undefined): Promise<CustomerEntity> {
    if (!credential) throw this.unauthenticated();
    const digest = createHmac('sha256', this.sessionHmacSecret).update(credential).digest();
    const session = await manager.getRepository(BrowserSessionEntity).createQueryBuilder('session')
      .where('session.tokenDigest = :digest', { digest })
      .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
      .getOne();
    if (!session) throw this.unauthenticated();
    const customer = await manager.getRepository(CustomerEntity).findOneBy({ id: session.customerId });
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw this.unauthenticated();
    return customer;
  }

  private async lockPreference(manager: EntityManager, customerId: string): Promise<CustomerBrowsingHistoryPreferenceEntity> {
    const repository = manager.getRepository(CustomerBrowsingHistoryPreferenceEntity);
    await repository.createQueryBuilder().insert().values({
      id: randomUUID(), customerId, enabled: true, revision: '0',
    }).orIgnore().execute();
    const preference = await repository.createQueryBuilder('preference')
      .where('preference.customerId = :customerId', { customerId })
      .setLock('pessimistic_write')
      .getOne();
    if (!preference) throw this.historyUnavailable();
    return preference;
  }

  private async cleanup(manager: EntityManager, customerId: string): Promise<boolean> {
    const repository = manager.getRepository(CustomerBrowsingHistoryEntryEntity);
    const cutoff = utcDateOffset(-(retainedDateCount - 1));
    const expired = await repository.delete({ customerId, viewDate: LessThan(cutoff) });
    const count = await repository.countBy({ customerId });
    let capacityChanged = false;
    if (count > retainedEntryLimit) {
      const overflow = await repository.find({
        select: { id: true },
        where: { customerId },
        order: { lastViewedAt: 'ASC', id: 'ASC' },
        take: count - retainedEntryLimit,
      });
      if (overflow.length > 0) {
        const removed = await repository.delete({ id: In(overflow.map((entry) => entry.id)), customerId });
        capacityChanged = (removed.affected ?? 0) > 0;
      }
    }
    return (expired.affected ?? 0) > 0 || capacityChanged;
  }

  private mapHistoryFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) return this.historyUnavailable();
    return this.internalError();
  }

  private invalid(): never {
    throw new AccountError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
  }

  private unauthenticated(): AccountError {
    return new AccountError(HttpStatus.UNAUTHORIZED, 'UNAUTHENTICATED', 'You must sign in to continue.');
  }

  private historyChanged(): AccountError {
    return new AccountError(HttpStatus.CONFLICT, 'HISTORY_CHANGED', 'Your browsing history changed. Reload to see the latest entries.');
  }

  private catalogUnavailable(): AccountError {
    return new AccountError(HttpStatus.SERVICE_UNAVAILABLE, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.');
  }

  private historyUnavailable(): AccountError {
    return new AccountError(HttpStatus.SERVICE_UNAVAILABLE, 'HISTORY_UNAVAILABLE', 'Browsing history is temporarily unavailable. Please try again later.');
  }

  private internalError(): AccountError {
    return new AccountError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }
}

function nextRevision(value: string): string {
  const next = BigInt(value) + 1n;
  if (next > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Browsing-history revision exhausted');
  return next.toString();
}

function toRevision(value: string): number {
  const revision = Number(value);
  if (!Number.isSafeInteger(revision) || revision < 0) throw new Error('Invalid browsing-history revision');
  return revision;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function utcDateOffset(days: number): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days)).toISOString().slice(0, 10);
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

function toProductCard(product: CatalogProductEntity): ProductCardPayload {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    imageUrl: product.imageUrl,
    price: decimalToCents(product.priceAmount),
    compareAtPrice: product.compareAtPriceAmount === null ? null : decimalToCents(product.compareAtPriceAmount),
    currency: product.currency,
    ratingAverage: product.ratingAverage === null ? null : Number(product.ratingAverage),
    reviewCount: product.reviewCount,
    badge: product.badge,
  };
}

function decimalToCents(value: string): number {
  const [whole, fraction = ''] = value.split('.');
  return Number(BigInt(whole) * 100n + BigInt(`${fraction}00`.slice(0, 2)));
}
