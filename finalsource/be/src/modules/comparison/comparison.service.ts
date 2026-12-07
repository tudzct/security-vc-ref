import { createHash, randomBytes, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request, Response } from 'express';
import { DataSource, In, Repository } from 'typeorm';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { BrowserComparisonItemEntity, type ComparisonVariantOptions } from './entities/browser-comparison-item.entity';
import { BrowserComparisonEntity } from './entities/browser-comparison.entity';

const COOKIE_NAME = 'clicon_comparison';
const COMPARISON_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_COMPARISON_VARIANTS = 3;

type ComparisonItemStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNAVAILABLE';

export interface ComparisonItemSnapshot {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  options: ComparisonVariantOptions;
  imageUrl: string | null;
  currency: 'USD';
  price: number | null;
  status: ComparisonItemStatus;
  ratingAverage: number | null;
  reviewCount: number | null;
  sellerName: string | null;
  brandName: string | null;
  model: string | null;
  size: string | null;
  weight: string | null;
}

export interface ComparisonOperationResponse {
  message: string;
  data: { comparison: { itemCount: number; items: ComparisonItemSnapshot[] } } |
    { variantId: string; included: boolean; itemCount: number };
}

interface CurrentVariant {
  variant: CatalogProductVariantEntity;
  product: CatalogProductEntity;
  imageUrl: string | null;
}

@Injectable()
export class ComparisonService {
  constructor(
    @InjectRepository(BrowserComparisonEntity) private readonly comparisons: Repository<BrowserComparisonEntity>,
    @InjectRepository(BrowserComparisonItemEntity) private readonly comparisonItems: Repository<BrowserComparisonItemEntity>,
    @InjectRepository(CatalogProductVariantEntity) private readonly variants: Repository<CatalogProductVariantEntity>,
    @InjectRepository(CatalogProductImageEntity) private readonly productImages: Repository<CatalogProductImageEntity>,
    @InjectRepository(CatalogVariantImageEntity) private readonly variantImages: Repository<CatalogVariantImageEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async getComparison(request: Request): Promise<ComparisonOperationResponse> {
    const token = this.readCookieToken(request);
    if (!token) return this.emptyComparison();
    try {
      const comparison = await this.comparisons.findOne({
        where: { contextTokenHash: this.hashToken(token) },
        relations: { items: true },
      });
      if (!comparison || comparison.expiresAt.getTime() <= Date.now()) return this.emptyComparison();
      const orderedItems = comparison.items.sort((left, right) => left.position - right.position);
      const items = await this.currentSnapshot(orderedItems);
      return { message: 'Comparison retrieved.', data: { comparison: { itemCount: items.length, items } } };
    } catch (error: unknown) {
      this.rethrow(error, 'COMPARISON_UNAVAILABLE', 'Product comparison is temporarily unavailable. Please try again later.');
    }
  }

  async includeVariant(request: Request, response: Response, variantId: string): Promise<ComparisonOperationResponse> {
    const token = this.readCookieToken(request) ?? this.newToken();
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const comparison = await this.ensureWritableComparison(manager, token);
        const items = manager.getRepository(BrowserComparisonItemEntity);
        const existing = await items.findOne({ where: { comparisonId: comparison.id, variantId } });
        if (existing) {
          comparison.expiresAt = this.expiryFrom(Date.now());
          await manager.getRepository(BrowserComparisonEntity).save(comparison);
          const itemCount = await items.count({ where: { comparisonId: comparison.id } });
          return { included: true, itemCount };
        }

        const currentItems = await items.find({ where: { comparisonId: comparison.id }, order: { position: 'ASC' } });
        if (currentItems.length >= MAX_COMPARISON_VARIANTS) {
          throw new ConflictException({
            code: 'COMPARISON_LIMIT_REACHED',
            message: 'You can compare at most 3 product configurations. Remove one before adding another.',
          });
        }
        const current = await this.currentVariant(manager, variantId);
        if (!current) {
          throw new NotFoundException({ code: 'VARIANT_NOT_FOUND', message: 'This product configuration is not available.' });
        }
        const maxPosition = currentItems.reduce((maximum, item) => Math.max(maximum, item.position), -1);
        if (!Number.isSafeInteger(maxPosition) || maxPosition >= 4_294_967_294) {
          throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
        }
        await items.save(items.create({
          comparisonId: comparison.id,
          variantId,
          productId: current.product.id,
          slug: current.product.slug,
          name: current.product.name,
          options: this.normalizeOptions(current.variant.options),
          imageUrl: current.imageUrl,
          position: maxPosition + 1,
        }));
        comparison.expiresAt = this.expiryFrom(Date.now());
        await manager.getRepository(BrowserComparisonEntity).save(comparison);
        return { included: true, itemCount: currentItems.length + 1 };
      });
      this.setCookie(response, request, token);
      return { message: 'Added to comparison.', data: { variantId, ...result } };
    } catch (error: unknown) {
      this.rethrow(error, 'COMPARISON_UNAVAILABLE', 'Product comparison is temporarily unavailable. Please try again later.');
    }
  }

  async excludeVariant(request: Request, response: Response, variantId: string): Promise<ComparisonOperationResponse> {
    const token = this.readCookieToken(request) ?? this.newToken();
    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const comparison = await this.ensureWritableComparison(manager, token);
        const items = manager.getRepository(BrowserComparisonItemEntity);
        const existingItems = await items.find({ where: { comparisonId: comparison.id }, order: { position: 'ASC' } });
        const remaining = existingItems.filter((item) => item.variantId !== variantId);
        if (remaining.length !== existingItems.length) {
          await items.delete({ comparisonId: comparison.id, variantId });
          remaining.forEach((item, index) => { item.position = index; });
          if (remaining.length > 0) await items.save(remaining);
        }
        comparison.expiresAt = this.expiryFrom(Date.now());
        await manager.getRepository(BrowserComparisonEntity).save(comparison);
        return { included: false, itemCount: remaining.length };
      });
      this.setCookie(response, request, token);
      return { message: 'Removed from comparison.', data: { variantId, ...result } };
    } catch (error: unknown) {
      this.rethrow(error, 'COMPARISON_UNAVAILABLE', 'Product comparison is temporarily unavailable. Please try again later.');
    }
  }

  private emptyComparison(): ComparisonOperationResponse {
    return { message: 'Comparison retrieved.', data: { comparison: { itemCount: 0, items: [] } } };
  }

  private async ensureWritableComparison(
    manager: ReturnType<DataSource['createEntityManager']>,
    token: string,
  ): Promise<BrowserComparisonEntity> {
    const repository = manager.getRepository(BrowserComparisonEntity);
    const hash = this.hashToken(token);
    await repository.createQueryBuilder().insert().into(BrowserComparisonEntity).values({
      id: randomUUID(), contextTokenHash: hash, expiresAt: this.expiryFrom(Date.now()),
    }).orIgnore().execute();
    let comparison = await repository.createQueryBuilder('comparison')
      .where('comparison.context_token_hash = :hash', { hash })
      .setLock('pessimistic_write')
      .getOne();
    if (!comparison) throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
    if (comparison.expiresAt.getTime() <= Date.now()) {
      await repository.delete({ id: comparison.id });
      await repository.createQueryBuilder().insert().into(BrowserComparisonEntity).values({
        id: randomUUID(), contextTokenHash: hash, expiresAt: this.expiryFrom(Date.now()),
      }).orIgnore().execute();
      comparison = await repository.createQueryBuilder('comparison')
        .where('comparison.context_token_hash = :hash', { hash })
        .setLock('pessimistic_write')
        .getOne();
      if (!comparison) throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
    }
    return comparison;
  }

  private async currentVariant(
    manager: ReturnType<DataSource['createEntityManager']>,
    variantId: string,
  ): Promise<CurrentVariant | null> {
    try {
      const variant = await manager.getRepository(CatalogProductVariantEntity).findOne({
        where: { id: variantId }, relations: { product: { brand: true } },
      });
      if (!variant?.isPublished || !variant.product?.isPublished) return null;
      const variantImage = await manager.getRepository(CatalogVariantImageEntity).findOne({
        where: { variantId }, order: { sortOrder: 'ASC', imageId: 'ASC' },
      });
      const productImage = variantImage ? null : await manager.getRepository(CatalogProductImageEntity).findOne({
        where: { productId: variant.productId }, order: { sortOrder: 'ASC', imageId: 'ASC' },
      });
      return {
        variant,
        product: variant.product,
        imageUrl: variantImage?.url ?? productImage?.url ?? variant.product.imageUrl ?? null,
      };
    } catch (error: unknown) {
      this.rethrow(error, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.');
    }
  }

  private async currentSnapshot(lines: BrowserComparisonItemEntity[]): Promise<ComparisonItemSnapshot[]> {
    if (lines.length === 0) return [];
    try {
      const variantIds = lines.map((line) => line.variantId);
      const variants = await this.variants.find({ where: { id: In(variantIds) }, relations: { product: { brand: true } } });
      const byVariant = new Map(variants.map((variant) => [variant.id, variant]));
      const availableVariants = variants.filter((variant) => variant.isPublished && variant.product?.isPublished);
      const availableVariantIds = availableVariants.map((variant) => variant.id);
      const productIds = [...new Set(availableVariants.map((variant) => variant.productId))];
      const [variantImages, productImages] = await Promise.all([
        availableVariantIds.length > 0 ? this.variantImages.find({
          where: { variantId: In(availableVariantIds) }, order: { sortOrder: 'ASC', imageId: 'ASC' },
        }) : Promise.resolve([]),
        productIds.length > 0 ? this.productImages.find({
          where: { productId: In(productIds) }, order: { sortOrder: 'ASC', imageId: 'ASC' },
        }) : Promise.resolve([]),
      ]);
      const variantImageById = new Map<string, string>();
      for (const image of variantImages) if (!variantImageById.has(image.variantId)) variantImageById.set(image.variantId, image.url);
      const productImageById = new Map<string, string>();
      for (const image of productImages) if (!productImageById.has(image.productId)) productImageById.set(image.productId, image.url);

      return lines.map((line): ComparisonItemSnapshot => {
        const variant = byVariant.get(line.variantId);
        const product = variant?.product;
        if (!variant || !product || !variant.isPublished || !product.isPublished) {
          return {
            variantId: line.variantId, productId: line.productId, slug: line.slug, name: line.name,
            options: this.normalizeOptions(line.options), imageUrl: line.imageUrl, currency: 'USD', price: null,
            status: 'UNAVAILABLE', ratingAverage: null, reviewCount: null, sellerName: null, brandName: null,
            model: null, size: null, weight: null,
          };
        }
        const reviewCount = product.reviewCount;
        const ratingAverage = reviewCount === 0 || product.ratingAverage === null ? null : Number(product.ratingAverage);
        if (ratingAverage !== null && (!Number.isFinite(ratingAverage) || ratingAverage < 0 || ratingAverage > 5)) {
          throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
        }
        return {
          variantId: line.variantId,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          options: this.normalizeOptions(variant.options),
          imageUrl: variantImageById.get(variant.id) ?? productImageById.get(product.id) ?? product.imageUrl ?? line.imageUrl,
          currency: 'USD',
          price: this.toApiCents(variant.price),
          status: variant.availability === 'IN_STOCK' && variant.inventoryQuantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
          ratingAverage,
          reviewCount,
          sellerName: product.sellerName,
          brandName: product.brand.name,
          model: variant.model,
          size: this.normalizeOptions(variant.options).size,
          weight: variant.weight,
        };
      });
    } catch (error: unknown) {
      this.rethrow(error, 'CATALOG_UNAVAILABLE', 'The product catalog is temporarily unavailable. Please try again later.');
    }
  }

  private normalizeOptions(value: unknown): ComparisonVariantOptions {
    const record = typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
    const textOrNull = (key: string): string | null => typeof record[key] === 'string' && record[key].length > 0 ? record[key] : null;
    return { color: textOrNull('color'), size: textOrNull('size'), memory: textOrNull('memory'), storage: textOrNull('storage') };
  }

  private toApiCents(value: string): number {
    const cents = Number(value);
    if (!Number.isSafeInteger(cents) || cents < 0) {
      throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
    }
    return cents;
  }

  private readCookieToken(request: Request): string | null {
    const header = request.headers.cookie;
    if (!header) return null;
    const cookie = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
    if (!cookie) return null;
    const token = cookie.slice(COOKIE_NAME.length + 1);
    return /^[A-Za-z0-9_-]{40,64}$/.test(token) ? token : null;
  }

  private newToken(): string {
    return randomBytes(32).toString('base64url');
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private setCookie(response: Response, request: Request, token: string): void {
    response.cookie(COOKIE_NAME, token, {
      httpOnly: true, sameSite: 'lax', secure: request.secure, path: '/api/v1', maxAge: COMPARISON_LIFETIME_MS,
    });
  }

  private expiryFrom(milliseconds: number): Date {
    return new Date(milliseconds + COMPARISON_LIFETIME_MS);
  }

  private rethrow(error: unknown, code: 'COMPARISON_UNAVAILABLE' | 'CATALOG_UNAVAILABLE', message: string): never {
    if (error instanceof HttpException) throw error;
    const candidate = typeof error === 'object' && error !== null
      ? error as { code?: unknown; driverError?: { code?: unknown } }
      : {};
    const nestedCode = candidate.driverError?.code;
    const databaseCode = typeof candidate.code === 'string' ? candidate.code : typeof nestedCode === 'string' ? nestedCode : '';
    if (['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ER_CON_COUNT_ERROR'].includes(databaseCode)) {
      throw new ServiceUnavailableException({ code, message });
    }
    if (code === 'COMPARISON_UNAVAILABLE') {
      throw new ServiceUnavailableException({ code, message });
    }
    throw new InternalServerErrorException('Unable to complete your request. Please try again later.');
  }
}
