import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository, SelectQueryBuilder } from 'typeorm';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { ProductQueryDto } from './dto/product-query.dto';
import { CatalogBrand } from './entities/catalog-brand.entity';
import { CatalogCategory } from './entities/catalog-category.entity';
import { CatalogTag } from './entities/catalog-tag.entity';
import { Product } from './entities/product.entity';
import { ProductTag } from './entities/product-tag.entity';

const CATALOG_UNAVAILABLE = 'The product catalog is temporarily unavailable. Please try again later.';
const INTERNAL_ERROR = 'Unable to complete your request. Please try again later.';
const VALIDATION_ERROR = 'Please correct the highlighted fields.';
const PAGE_SIZE = 24;

export interface FilterOptions {
  currency: 'USD';
  categories: Array<{ slug: string; name: string }>;
  brands: Array<{ slug: string; name: string }>;
  tags: Array<{ slug: string; name: string }>;
  priceRange: { min: number; max: number } | null;
}

export interface ProductCard {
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

export interface ProductResults {
  items: ProductCard[];
  pagination: { page: number; pageSize: 24; totalItems: number; totalPages: number };
}

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(CatalogCategory) private readonly categories: Repository<CatalogCategory>,
    @InjectRepository(CatalogBrand) private readonly brands: Repository<CatalogBrand>,
    @InjectRepository(CatalogTag) private readonly tags: Repository<CatalogTag>,
    @InjectRepository(Product) private readonly products: Repository<Product>,
  ) {}

  async getFilterOptions(): Promise<FilterOptions> {
    try {
      const [publishedCategories, brands, tags, range] = await Promise.all([
        this.categories.createQueryBuilder('category')
          .select(['category.slug', 'category.name'])
          .where('EXISTS (SELECT 1 FROM products p WHERE p.category_id = category.id AND p.publication_status = :published)', { published: 'PUBLISHED' })
          .orderBy('category.displayOrder', 'ASC')
          .addOrderBy('category.name', 'ASC')
          .getMany(),
        this.brands.createQueryBuilder('brand')
          .select(['brand.slug', 'brand.name'])
          .where('EXISTS (SELECT 1 FROM products p WHERE p.brand_id = brand.id AND p.publication_status = :published)', { published: 'PUBLISHED' })
          .orderBy('brand.displayOrder', 'ASC')
          .addOrderBy('brand.name', 'ASC')
          .getMany(),
        this.tags.createQueryBuilder('tag')
          .select(['tag.slug', 'tag.name'])
          .where('EXISTS (SELECT 1 FROM product_tags pt INNER JOIN products p ON p.id = pt.product_id WHERE pt.tag_id = tag.id AND p.publication_status = :published)', { published: 'PUBLISHED' })
          .orderBy('tag.displayOrder', 'ASC')
          .addOrderBy('tag.name', 'ASC')
          .getMany(),
        this.products.createQueryBuilder('product')
          .select('MIN(product.priceCents)', 'min')
          .addSelect('MAX(product.priceCents)', 'max')
          .where('product.publicationStatus = :published', { published: 'PUBLISHED' })
          .getRawOne<{ min: string | number | null; max: string | number | null }>(),
      ]);
      const priceRange = range?.min === null || range?.min === undefined || range.max === null || range.max === undefined
        ? null
        : { min: Number(range.min), max: Number(range.max) };
      return {
        currency: 'USD',
        categories: publishedCategories.map(({ slug, name }) => ({ slug, name })),
        brands: brands.map(({ slug, name }) => ({ slug, name })),
        tags: tags.map(({ slug, name }) => ({ slug, name })),
        priceRange,
      };
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }

  async findProducts(query: ProductQueryDto): Promise<ProductResults> {
    let builder: SelectQueryBuilder<Product>;
    try {
      builder = this.products.createQueryBuilder('product')
        .innerJoin(CatalogCategory, 'category', 'category.id = product.categoryId')
        .innerJoin(CatalogBrand, 'brand', 'brand.id = product.brandId')
        .where('product.publicationStatus = :published', { published: 'PUBLISHED' });
      await this.validateSlugs(query);
      this.applyFilters(builder, query);
      const totalItems = await builder.clone().getCount();
      const totalPages = Math.ceil(totalItems / PAGE_SIZE);
      const actualPage = totalPages === 0 ? 1 : Math.min(query.page, totalPages);
      const rows = totalItems === 0 ? [] : await builder.clone()
        .orderBy(this.sortColumn(query), this.sortDirection(query))
        .addOrderBy('product.id', 'ASC')
        .skip((actualPage - 1) * PAGE_SIZE)
        .take(PAGE_SIZE)
        .getMany();
      return {
        items: rows.map((product) => this.toCard(product)),
        pagination: { page: actualPage, pageSize: PAGE_SIZE, totalItems, totalPages },
      };
    } catch (error) {
      if (error instanceof CatalogApiError) throw error;
      if (error instanceof QueryFailedError) throw new CatalogApiError(503, CATALOG_UNAVAILABLE);
      throw new CatalogApiError(500, INTERNAL_ERROR);
    }
  }


  private async validateSlugs(query: ProductQueryDto): Promise<void> {
    if (query.category && !(await this.categories.exists({ where: { slug: query.category } }))) {
      throw new CatalogApiError(400, VALIDATION_ERROR);
    }
    if (query.brand?.length) {
      const found = await this.brands.createQueryBuilder('brand')
        .select('COUNT(brand.id)', 'count')
        .where('brand.slug IN (:...brands)', { brands: query.brand })
        .getRawOne<{ count: string | number }>();
      if (Number(found?.count ?? 0) !== query.brand.length) throw new CatalogApiError(400, VALIDATION_ERROR);
    }
    if (query.tag?.length) {
      const found = await this.tags.createQueryBuilder('tag')
        .select('COUNT(tag.id)', 'count')
        .where('tag.slug IN (:...tags)', { tags: query.tag })
        .getRawOne<{ count: string | number }>();
      if (Number(found?.count ?? 0) !== query.tag.length) throw new CatalogApiError(400, VALIDATION_ERROR);
    }
  }

  private applyFilters(builder: SelectQueryBuilder<Product>, query: ProductQueryDto): void {
    if (query.q) {
      const phrase = query.q.toLowerCase().replace(/[!%_]/g, (character) => `!${character}`);
      builder.andWhere("(LOWER(product.name) LIKE :phrase ESCAPE '!' OR LOWER(product.sku) LIKE :phrase ESCAPE '!')", { phrase: `%${phrase}%` });
    }
    if (query.category) builder.andWhere('category.slug = :category', { category: query.category });
    if (query.brand?.length) builder.andWhere('brand.slug IN (:...brands)', { brands: query.brand });
    if (query.tag?.length) {
      const matchingProducts = builder.subQuery()
        .select('productTag.productId')
        .from(ProductTag, 'productTag')
        .innerJoin(CatalogTag, 'tag', 'tag.id = productTag.tagId')
        .where('tag.slug IN (:...tags)')
        .getQuery();
      builder.andWhere(`product.id IN ${matchingProducts}`).setParameter('tags', query.tag);
    }
    if (query.minPrice !== undefined) builder.andWhere('product.priceCents >= :minPrice', { minPrice: query.minPrice });
    if (query.maxPrice !== undefined) builder.andWhere('product.priceCents <= :maxPrice', { maxPrice: query.maxPrice });
    if (query.rating === '5') builder.andWhere('product.reviewCount > 0 AND product.ratingSum = product.reviewCount * 5');
  }

  private sortColumn(query: ProductQueryDto): string {
    switch (query.sort) {
      case 'price_asc':
      case 'price_desc': return 'product.priceCents';
      case 'newest': return 'product.publishedAt';
      case 'popular': return 'product.popularityScore';
    }
  }

  private sortDirection(query: ProductQueryDto): 'ASC' | 'DESC' {
    return query.sort === 'price_asc' ? 'ASC' : 'DESC';
  }

  private toCard(product: Product): ProductCard {
    const price = Number(product.priceCents);
    const compareAtPrice = product.compareAtPriceCents === null ? null : Number(product.compareAtPriceCents);
    if (!Number.isSafeInteger(price) || (compareAtPrice !== null && !Number.isSafeInteger(compareAtPrice))) throw new CatalogApiError(500, INTERNAL_ERROR);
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
  }
}
