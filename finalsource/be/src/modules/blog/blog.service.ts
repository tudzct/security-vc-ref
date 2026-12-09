import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BlogArticlesQueryDto } from './dto/blog-articles-query.dto';
import { BlogArticleBodyBlockEntity } from './entities/blog-article-body-block.entity';
import { BlogArticleEntity } from './entities/blog-article.entity';
import { BlogArticleTagEntity } from './entities/blog-article-tag.entity';
import { BlogCategoryEntity } from './entities/blog-category.entity';
import { BlogGalleryImageEntity } from './entities/blog-gallery-image.entity';
import { BlogTagEntity } from './entities/blog-tag.entity';
import { BlogCommentCountProvider } from './blog-comment-count.provider';

interface BlogCategoryDto { slug: string; name: string }
interface BlogTagDto { slug: string; name: string }
interface BlogArticleSummaryDto {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  imageAlt: string;
  authorName: string;
  category: BlogCategoryDto;
  tags: BlogTagDto[];
  publishedAt: string;
  commentCount: number;
}

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(BlogArticleEntity) private readonly articles: Repository<BlogArticleEntity>,
    @InjectRepository(BlogCategoryEntity) private readonly categories: Repository<BlogCategoryEntity>,
    @InjectRepository(BlogTagEntity) private readonly tags: Repository<BlogTagEntity>,
    @InjectRepository(BlogGalleryImageEntity) private readonly gallery: Repository<BlogGalleryImageEntity>,
    private readonly commentCounts: BlogCommentCountProvider,
  ) {}

  async metadata(query: Record<string, unknown>): Promise<{ message: string; data: unknown }> {
    try {
      if (Object.keys(query).length > 0) {
        throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
      }
      const [categories, tags, latest, gallery] = await Promise.all([
        this.categories.createQueryBuilder('category')
          .innerJoin('category.articles', 'article', 'article.isPublished = :published', { published: true })
          .select(['category.slug', 'category.name', 'category.displayOrder', 'category.id'])
          .distinct(true)
          .orderBy('category.displayOrder', 'ASC')
          .addOrderBy('category.id', 'ASC')
          .getMany(),
        this.tags.createQueryBuilder('tag')
          .innerJoin('tag.articleTags', 'articleTag')
          .innerJoin('articleTag.article', 'article', 'article.isPublished = :published', { published: true })
          .select(['tag.slug', 'tag.name', 'tag.displayOrder', 'tag.id'])
          .distinct(true)
          .orderBy('tag.displayOrder', 'ASC')
          .addOrderBy('tag.id', 'ASC')
          .getMany(),
        this.articleQuery().orderBy('article.publishedAt', 'DESC').addOrderBy('article.id', 'DESC').take(4).getMany(),
        this.gallery.find({ order: { displayOrder: 'ASC' }, take: 8 }),
      ]);
      const summary = await this.summaries(latest);
      return {
        message: 'Blog metadata retrieved.',
        data: {
          categories: categories.map((category) => ({ slug: category.slug, name: category.name })),
          tags: tags.map((tag) => ({ slug: tag.slug, name: tag.name })),
          latest: summary,
          gallery: gallery.map((image) => ({ url: image.url, alt: image.alt })),
        },
      };
    } catch (error: unknown) {
      this.rethrowOrUnavailable(error);
    }
  }

  async list(query: BlogArticlesQueryDto): Promise<{ message: string; data: unknown }> {
    try {
      const keyword = query.q?.trim();
      if (keyword && Array.from(keyword).length > 100) {
        throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
      }
      const page = query.page === undefined ? 1 : Number(query.page);
      if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) {
        throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
      }
      const builder = this.articleQuery();
      if (keyword) {
        builder.andWhere('(LOCATE(LOWER(:keyword), LOWER(article.title)) > 0 OR LOCATE(LOWER(:keyword), LOWER(article.excerpt)) > 0)', { keyword });
      }
      if (query.category) {
        const categoryIsPublished = await this.categories.createQueryBuilder('category')
          .innerJoin('category.articles', 'publishedArticle', 'publishedArticle.isPublished = :published', { published: true })
          .where('category.slug = :categorySlug', { categorySlug: query.category })
          .getExists();
        if (!categoryIsPublished) {
          throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
        }
        builder.andWhere('category.slug = :categorySlug', { categorySlug: query.category });
      }
      if (query.tag) {
        const tagIsPublished = await this.tags.createQueryBuilder('tag')
          .innerJoin('tag.articleTags', 'articleTag')
          .innerJoin('articleTag.article', 'publishedArticle', 'publishedArticle.isPublished = :published', { published: true })
          .where('tag.slug = :tagSlug', { tagSlug: query.tag })
          .getExists();
        if (!tagIsPublished) {
          throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
        }
        builder.innerJoin('article.articleTags', 'filterArticleTag')
          .innerJoin('filterArticleTag.tag', 'filterTag')
          .andWhere('filterTag.slug = :tagSlug', { tagSlug: query.tag });
      }
      const sort = query.sort ?? 'popular';
      if (sort === 'newest') {
        builder.orderBy('article.publishedAt', 'DESC').addOrderBy('article.id', 'DESC');
      } else if (sort === 'oldest') {
        builder.orderBy('article.publishedAt', 'ASC').addOrderBy('article.id', 'ASC');
      } else {
        // The current approved synthetic content has no comments; UC-021 replaces
        // this zero-count provider when its comment store is integrated.
        builder.orderBy('article.publishedAt', 'DESC').addOrderBy('article.id', 'DESC');
      }
      builder.skip((page - 1) * 8).take(8);
      const [rows, totalItems] = await builder.getManyAndCount();
      const items = await this.summaries(rows);
      return {
        message: 'Blog articles retrieved.',
        data: { items, page, pageSize: 8, totalItems, totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / 8) },
      };
    } catch (error: unknown) {
      this.rethrowOrUnavailable(error);
    }
  }

  async article(slug: string, query: Record<string, unknown>): Promise<{ message: string; data: unknown }> {
    try {
      if (Object.keys(query).length > 0 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) {
        throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
      }
      const article = await this.articleQuery()
        .leftJoinAndSelect('article.bodyBlocks', 'bodyBlock')
        .where('article.slug = :slug', { slug })
        .andWhere('article.isPublished = :published', { published: true })
        .orderBy('bodyBlock.position', 'ASC')
        .getOne();
      if (!article) {
        throw new NotFoundException({ code: 'ARTICLE_NOT_FOUND', message: 'This article is not available.' });
      }
      const [summary] = await this.summaries([article]);
      return {
        message: 'Blog article retrieved.',
        data: {
          article: {
            ...summary,
            body: article.bodyBlocks.map((block) => this.bodyBlock(block)),
          },
        },
      };
    } catch (error: unknown) {
      this.rethrowOrUnavailable(error);
    }
  }

  private articleQuery(): SelectQueryBuilder<BlogArticleEntity> {
    return this.articles.createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.articleTags', 'articleTag')
      .leftJoinAndSelect('articleTag.tag', 'tag')
      .where('article.isPublished = :published', { published: true });
  }

  private async summaries(articles: readonly BlogArticleEntity[]): Promise<BlogArticleSummaryDto[]> {
    const counts = await this.commentCounts.countsFor(articles.map((article) => article.id));
    return articles.map((article) => ({
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      imageUrl: article.imageUrl,
      imageAlt: article.imageAlt,
      authorName: article.authorName,
      category: { slug: article.category.slug, name: article.category.name },
      tags: [...(article.articleTags ?? [])]
        .sort((left, right) => left.displayOrder - right.displayOrder)
        .map((articleTag: BlogArticleTagEntity) => ({ slug: articleTag.tag.slug, name: articleTag.tag.name })),
      publishedAt: article.publishedAt.toISOString(),
      commentCount: counts.get(article.id) ?? 0,
    }));
  }

  private bodyBlock(block: BlogArticleBodyBlockEntity): Record<string, unknown> {
    switch (block.blockType) {
      case 'paragraph':
      case 'heading':
        return { type: block.blockType, text: block.textContent ?? '' };
      case 'list':
        return { type: 'list', items: Array.isArray(block.itemsJson) ? block.itemsJson : [] };
      case 'quote':
        return { type: 'quote', text: block.textContent ?? '', attribution: block.attribution };
      case 'image':
        return { type: 'image', url: block.imageUrl ?? '', alt: block.imageAlt ?? '', caption: block.caption };
    }
  }

  private rethrowOrUnavailable(error: unknown): never {
    if (error instanceof BadRequestException || error instanceof NotFoundException || error instanceof ServiceUnavailableException) {
      throw error;
    }
    throw new ServiceUnavailableException({
      code: 'BLOG_UNAVAILABLE',
      message: 'Blog content is temporarily unavailable. Please try again later.',
    });
  }
}
