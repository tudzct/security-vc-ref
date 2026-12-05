import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository, SelectQueryBuilder } from 'typeorm';
import { BlogApiError, blogUnavailableError, blogValidationError } from './blog-api.error';
import type { BlogSort } from './dto/blog-article-query.dto';
import { BlogArticle, type BlogBodyBlock } from './entities/blog-article.entity';
import { BlogCategory } from './entities/blog-category.entity';
import { BlogGalleryImage } from './entities/blog-gallery-image.entity';
import { BlogTag } from './entities/blog-tag.entity';

const PAGE_SIZE = 8;
const ARTICLE_NOT_FOUND = new BlogApiError(404, 'ARTICLE_NOT_FOUND', 'This article is not available.');

interface BlogSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  imageAlt: string;
  authorName: string;
  category: { slug: string; name: string };
  tags: Array<{ slug: string; name: string }>;
  publishedAt: string;
  commentCount: number;
}

@Injectable()
export class BlogService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(BlogArticle) private readonly articles: Repository<BlogArticle>,
  ) {}

  async getMetadata(): Promise<{
    categories: Array<{ slug: string; name: string }>;
    tags: Array<{ slug: string; name: string }>;
    latest: BlogSummary[];
    gallery: Array<{ url: string; alt: string }>;
  }> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const categories = await manager.getRepository(BlogCategory)
          .createQueryBuilder('category')
          .innerJoin('category.articles', 'article', 'article.isPublished = :published', { published: true })
          .select(['category.id', 'category.slug', 'category.name', 'category.displayOrder'])
          .distinct(true)
          .orderBy('category.displayOrder', 'ASC')
          .getMany();
        const tags = await manager.getRepository(BlogTag)
          .createQueryBuilder('tag')
          .innerJoin('tag.articles', 'article', 'article.isPublished = :published', { published: true })
          .select(['tag.id', 'tag.slug', 'tag.name', 'tag.displayOrder'])
          .distinct(true)
          .orderBy('tag.displayOrder', 'ASC')
          .getMany();
        const latest = await this.publishedArticles(manager)
          .orderBy('article.publishedAt', 'DESC')
          .addOrderBy('article.id', 'DESC')
          .take(4)
          .getMany();
        const gallery = await manager.getRepository(BlogGalleryImage).find({
          order: { displayOrder: 'ASC' },
          take: 8,
        });
        return {
          categories: categories.map((item) => ({ slug: item.slug, name: item.name })),
          tags: tags.map((item) => ({ slug: item.slug, name: item.name })),
          latest: latest.map((item) => this.toSummary(item)),
          gallery: gallery.map((item) => ({ url: item.url, alt: item.alt })),
        };
      });
    } catch {
      throw blogUnavailableError();
    }
  }

  async findArticles(query: {
    q?: string;
    category?: string;
    tag?: string;
    sort: BlogSort;
    page: number;
  }): Promise<{ items: BlogSummary[]; page: number; pageSize: 8; totalItems: number; totalPages: number }> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        if (query.category) {
          const categoryCount = await manager.getRepository(BlogCategory)
            .createQueryBuilder('category')
            .innerJoin('category.articles', 'publishedArticle', 'publishedArticle.isPublished = :published', { published: true })
            .where('category.slug = :category', { category: query.category })
            .getCount();
          if (categoryCount === 0) throw blogValidationError();
        }
        if (query.tag) {
          const tagCount = await manager.getRepository(BlogTag)
            .createQueryBuilder('tag')
            .innerJoin('tag.articles', 'publishedArticle', 'publishedArticle.isPublished = :published', { published: true })
            .where('tag.slug = :tag', { tag: query.tag })
            .getCount();
          if (tagCount === 0) throw blogValidationError();
        }
        const builder = this.publishedArticles(manager);
        if (query.q) {
          const escaped = query.q.replace(/[!%_]/g, (character) => '!' + character);
          builder.andWhere("(article.title LIKE :search ESCAPE '!' OR article.excerpt LIKE :search ESCAPE '!')", {
            search: '%' + escaped + '%',
          });
        }
        if (query.category) builder.andWhere('category.slug = :category', { category: query.category });
        if (query.tag) builder.innerJoin('article.tags', 'filterTag', 'filterTag.slug = :tag', { tag: query.tag });
        this.applySort(builder, query.sort);
        const [rows, totalItems] = await builder
          .distinct(true)
          .skip((query.page - 1) * PAGE_SIZE)
          .take(PAGE_SIZE)
          .getManyAndCount();
        return {
          items: rows.map((item) => this.toSummary(item)),
          page: query.page,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / PAGE_SIZE),
        };
      });
    } catch (error: unknown) {
      if (error instanceof BlogApiError) throw error;
      throw blogUnavailableError();
    }
  }

  async getArticle(slug: string): Promise<{ article: BlogSummary & { body: BlogBodyBlock[] } }> {
    try {
      const article = await this.articles.findOne({
        where: { slug, isPublished: true },
        relations: { category: true, tags: true },
      });
      if (!article) throw ARTICLE_NOT_FOUND;
      return { article: { ...this.toSummary(article), body: article.body } };
    } catch (error: unknown) {
      if (error instanceof BlogApiError) throw error;
      throw blogUnavailableError();
    }
  }

  private publishedArticles(manager: EntityManager): SelectQueryBuilder<BlogArticle> {
    return manager.getRepository(BlogArticle)
      .createQueryBuilder('article')
      .innerJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.isPublished = :published', { published: true });
  }

  private applySort(builder: SelectQueryBuilder<BlogArticle>, sort: BlogSort): void {
    if (sort === 'oldest') {
      builder.orderBy('article.publishedAt', 'ASC').addOrderBy('article.id', 'ASC');
      return;
    }
    // UC-020's researcher-approved interim commentCount is zero until UC-021 is integrated.
    builder.orderBy('article.publishedAt', 'DESC').addOrderBy('article.id', 'DESC');
  }

  private toSummary(article: BlogArticle): BlogSummary {
    return {
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      imageUrl: article.imageUrl,
      imageAlt: article.imageAlt,
      authorName: article.authorName,
      category: { slug: article.category.slug, name: article.category.name },
      tags: [...(article.tags ?? [])]
        .sort((left, right) => left.displayOrder - right.displayOrder)
        .map((tag) => ({ slug: tag.slug, name: tag.name })),
      publishedAt: article.publishedAt.toISOString(),
      commentCount: 0,
    };
  }
}
