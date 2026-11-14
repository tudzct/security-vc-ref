import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, QueryFailedError, Repository } from 'typeorm';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { ComparisonError } from './comparison-error';
import { ComparisonEntity } from './entities/comparison.entity';
import { ComparisonItemEntity } from './entities/comparison-item.entity';

const comparisonLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
type Options = { color: string | null; size: string | null; memory: string | null; storage: string | null };
type Status = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';
type ComparisonLine = { variantId: string; productId: string; slug: string; name: string; options: Options; imageUrl: string | null; currency: 'USD'; price: number | null; status: Status; ratingAverage: number | null; reviewCount: number | null; sellerName: string | null; brandName: string | null; model: string | null; size: string | null; weight: string | null };
type CatalogLine = Omit<ComparisonLine, 'currency'> & { status: Exclude<Status, 'UNAVAILABLE'> };
type ReadResult = { message: string; data: { comparison: { itemCount: number; items: ComparisonLine[] } } };
type MutationResult = { message: string; data: { variantId: string; included: boolean; itemCount: number }; browserToken: string };

@Injectable()
export class ComparisonService {
  constructor(private readonly dataSource: DataSource, @InjectRepository(ComparisonEntity) private readonly comparisons: Repository<ComparisonEntity>) {}

  async getComparison(browserToken: string | null): Promise<ReadResult> {
    try {
      const comparison = await this.findComparison(this.comparisons.manager, browserToken, false);
      if (!comparison || comparison.expiresAt.getTime() <= Date.now()) return emptyComparison();
      const saved = await this.comparisons.manager.getRepository(ComparisonItemEntity).find({ where: { comparisonId: comparison.id }, order: { position: 'ASC' } });
      const items: ComparisonLine[] = [];
      for (const item of saved) {
        const current = await this.loadCatalog(this.comparisons.manager, item.variantId);
        items.push(current ? { ...current, currency: 'USD' } : unavailableLine(item));
      }
      return { message: 'Comparison retrieved.', data: { comparison: { itemCount: items.length, items } } };
    } catch (error: unknown) { throw this.mapFailure(error); }
  }

  async includeItem(browserToken: string | null, variantId: string): Promise<MutationResult> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const resolved = await this.resolveForMutation(manager, browserToken);
        const repository = manager.getRepository(ComparisonItemEntity);
        const existing = await repository.findOneBy({ comparisonId: resolved.comparison.id, variantId });
        if (!existing) {
          const itemCount = await repository.countBy({ comparisonId: resolved.comparison.id });
          if (itemCount >= 3) throw comparisonLimitReached();
          const catalog = await this.loadCatalog(manager, variantId);
          if (!catalog) throw variantNotFound();
          await repository.save(repository.create({ comparisonId: resolved.comparison.id, variantId, position: itemCount, lastKnownProductId: catalog.productId, lastKnownSlug: catalog.slug, lastKnownName: catalog.name, lastKnownColor: catalog.options.color, lastKnownSize: catalog.options.size, lastKnownMemory: catalog.options.memory, lastKnownStorage: catalog.options.storage, lastKnownImageUrl: catalog.imageUrl }));
        }
        resolved.comparison.expiresAt = expiresFromNow();
        await manager.save(resolved.comparison);
        const itemCount = await repository.countBy({ comparisonId: resolved.comparison.id });
        return { message: 'Added to comparison.', data: { variantId, included: true, itemCount }, browserToken: resolved.token };
      });
    } catch (error: unknown) { throw this.mapFailure(error); }
  }

  async removeItem(browserToken: string | null, variantId: string): Promise<MutationResult> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const resolved = await this.resolveForMutation(manager, browserToken);
        const repository = manager.getRepository(ComparisonItemEntity);
        await repository.delete({ comparisonId: resolved.comparison.id, variantId });
        const remaining = await repository.find({ where: { comparisonId: resolved.comparison.id }, order: { position: 'ASC' } });
        for (let position = 0; position < remaining.length; position += 1) {
          if (remaining[position].position !== position) await repository.update({ comparisonId: resolved.comparison.id, variantId: remaining[position].variantId }, { position });
        }
        resolved.comparison.expiresAt = expiresFromNow();
        await manager.save(resolved.comparison);
        return { message: 'Removed from comparison.', data: { variantId, included: false, itemCount: remaining.length }, browserToken: resolved.token };
      });
    } catch (error: unknown) { throw this.mapFailure(error); }
  }

  private async resolveForMutation(manager: EntityManager, token: string | null): Promise<{ comparison: ComparisonEntity; token: string }> {
    const current = await this.findComparison(manager, token, true);
    if (current) {
      if (current.expiresAt.getTime() <= Date.now()) await manager.getRepository(ComparisonItemEntity).delete({ comparisonId: current.id });
      return { comparison: current, token: token as string };
    }
    const newToken = randomBytes(32).toString('base64url');
    const comparison = manager.getRepository(ComparisonEntity).create({ id: randomUUID(), tokenDigest: digestToken(newToken), expiresAt: expiresFromNow() });
    await manager.save(comparison);
    return { comparison, token: newToken };
  }

  private async findComparison(manager: EntityManager, token: string | null, lock: boolean): Promise<ComparisonEntity | null> {
    if (!token || !tokenPattern.test(token)) return null;
    const query = manager.getRepository(ComparisonEntity).createQueryBuilder('comparison').addSelect('comparison.tokenDigest').where('comparison.tokenDigest = :digest', { digest: digestToken(token) });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private async loadCatalog(manager: EntityManager, variantId: string): Promise<CatalogLine | null> {
    try {
      const variant = await manager.getRepository(CatalogProductVariantEntity).findOne({ where: { id: variantId }, relations: { images: true, product: { brand: true, images: true } } });
      if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') return null;
      const variantImage = [...variant.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
      const productImage = [...variant.product.images].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))[0];
      return { variantId: variant.id, productId: variant.product.id, slug: variant.product.slug, name: variant.product.name, options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage }, imageUrl: variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? null, price: decimalToCents(variant.priceAmount), status: variant.availability, ratingAverage: variant.product.ratingAverage === null ? null : Number(variant.product.ratingAverage), reviewCount: variant.product.reviewCount, sellerName: variant.product.sellerName, brandName: variant.product.brand.name, model: variant.model, size: variant.size, weight: variant.weight };
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) throw catalogUnavailable();
      throw error;
    }
  }

  private mapFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) return comparisonUnavailable();
    return new ComparisonError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }
}

function emptyComparison(): ReadResult { return { message: 'Comparison retrieved.', data: { comparison: { itemCount: 0, items: [] } } }; }
function unavailableLine(item: ComparisonItemEntity): ComparisonLine { return { variantId: item.variantId, productId: item.lastKnownProductId, slug: item.lastKnownSlug, name: item.lastKnownName, options: { color: item.lastKnownColor, size: item.lastKnownSize, memory: item.lastKnownMemory, storage: item.lastKnownStorage }, imageUrl: item.lastKnownImageUrl, currency: 'USD', price: null, status: 'UNAVAILABLE', ratingAverage: null, reviewCount: null, sellerName: null, brandName: null, model: null, size: null, weight: null }; }
function digestToken(token: string): Buffer { return createHash('sha256').update(token).digest(); }
function expiresFromNow(): Date { return new Date(Date.now() + comparisonLifetimeMs); }
function decimalToCents(value: string): number { const [whole, fraction = ''] = value.split('.'); return Number(BigInt(whole) * 100n + BigInt(`${fraction}00`.slice(0, 2))); }
function variantNotFound(): ComparisonError { return new ComparisonError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'This product configuration is not available.'); }
function comparisonLimitReached(): ComparisonError { return new ComparisonError(HttpStatus.CONFLICT, 'COMPARISON_LIMIT_REACHED', 'You can compare at most 3 product configurations. Remove one before adding another.'); }
function catalogUnavailable(): ComparisonError { return new ComparisonError(HttpStatus.SERVICE_UNAVAILABLE, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.'); }
function comparisonUnavailable(): ComparisonError { return new ComparisonError(HttpStatus.SERVICE_UNAVAILABLE, 'COMPARISON_UNAVAILABLE', 'Product comparison is temporarily unavailable. Please try again later.'); }
