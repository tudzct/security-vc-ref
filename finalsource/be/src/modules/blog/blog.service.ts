import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TypeORMError } from 'typeorm';
import { BlogCommentCountReader } from './blog-comment-count.reader';
import { BlogError } from './blog-error';
import { BlogArticleBlockEntity } from './entities/blog-article-block.entity';
import { BlogArticleEntity } from './entities/blog-article.entity';
import { BlogCategoryEntity } from './entities/blog-category.entity';
import { BlogGalleryImageEntity } from './entities/blog-gallery-image.entity';
import { BlogTagEntity } from './entities/blog-tag.entity';
import { BlogBodyBlock, BlogListQuery, BlogSummary } from './blog.types';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(BlogArticleEntity) private readonly articles: Repository<BlogArticleEntity>,
    @InjectRepository(BlogCategoryEntity) private readonly categories: Repository<BlogCategoryEntity>,
    @InjectRepository(BlogTagEntity) private readonly tags: Repository<BlogTagEntity>,
    @InjectRepository(BlogGalleryImageEntity) private readonly gallery: Repository<BlogGalleryImageEntity>,
    private readonly commentCounts: BlogCommentCountReader,
  ) {}

  async metadata() {
    try {
      const [categories, tags, gallery, articles] = await Promise.all([
        this.categories.find({ order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.tags.find({ order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.gallery.find({ where: { active: true }, order: { displayOrder: 'ASC', id: 'ASC' }, take: 8 }),
        this.readPublishedArticles(),
      ]);
      const latest = this.sortNewest(articles).slice(0, 4);
      const counts = await this.commentCounts.read(latest.map((article) => article.id));
      return {
        message: 'Blog metadata retrieved.',
        data: {
          categories: categories.map(({ slug, name }) => ({ slug, name })),
          tags: tags.map(({ slug, name }) => ({ slug, name })),
          latest: latest.map((article) => this.summary(article, counts.get(article.id) ?? 0)),
          gallery: gallery.map(({ url, alt }) => ({ url, alt })),
        },
      };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  async list(query: BlogListQuery) {
    try {
      await this.requireKnownMetadata(query);
      const articles = await this.readPublishedArticles();
      const phrase = query.q?.toLocaleLowerCase('en-US');
      const filtered = articles.filter((article) => {
        if (query.category && article.category.slug !== query.category) return false;
        if (query.tag && !article.articleTags.some(({ tag }) => tag.slug === query.tag)) return false;
        if (!phrase) return true;
        return article.title.toLocaleLowerCase('en-US').includes(phrase)
          || article.excerpt.toLocaleLowerCase('en-US').includes(phrase);
      });
      const counts = await this.commentCounts.read(filtered.map((article) => article.id));
      const ordered = [...filtered].sort((left, right) => this.compare(left, right, query.sort, counts));
      const pageSize = 8;
      const totalItems = ordered.length;
      const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize);
      const offset = (query.page - 1) * pageSize;
      const items = offset >= totalItems ? [] : ordered.slice(offset, offset + pageSize);
      return {
        message: 'Blog articles retrieved.',
        data: {
          items: items.map((article) => this.summary(article, counts.get(article.id) ?? 0)),
          page: query.page,
          pageSize,
          totalItems,
          totalPages,
        },
      };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  async detail(slug: string) {
    try {
      const article = await this.articles.findOne({
        where: { slug, status: 'PUBLISHED' },
        relations: { category: true, articleTags: { tag: true }, blocks: { listItems: true } },
      });
      if (!article || !article.publishedAt) {
        throw new BlogError(HttpStatus.NOT_FOUND, 'ARTICLE_NOT_FOUND', 'This article is not available.');
      }
      article.blocks.sort((left, right) => left.position - right.position);
      article.blocks.forEach((block) => block.listItems.sort((left, right) => left.position - right.position));
      const counts = await this.commentCounts.read([article.id]);
      return {
        message: 'Blog article retrieved.',
        data: {
          article: {
            ...this.summary(article, counts.get(article.id) ?? 0),
            body: article.blocks.map((block) => this.bodyBlock(block)),
          },
        },
      };
    } catch (error: unknown) {
      this.rethrow(error);
    }
  }

  private async readPublishedArticles(): Promise<BlogArticleEntity[]> {
    const articles = await this.articles.find({
      where: { status: 'PUBLISHED' },
      relations: { category: true, articleTags: { tag: true } },
    });
    return articles.filter((article) => article.publishedAt !== null);
  }

  private async requireKnownMetadata(query: BlogListQuery): Promise<void> {
    const [categoryKnown, tagKnown] = await Promise.all([
      query.category ? this.categories.exists({ where: { slug: query.category } }) : Promise.resolve(true),
      query.tag ? this.tags.exists({ where: { slug: query.tag } }) : Promise.resolve(true),
    ]);
    const errors: Record<string, string[]> = {};
    if (!categoryKnown) errors.category = ['Select a known category.'];
    if (!tagKnown) errors.tag = ['Select a known tag.'];
    if (Object.keys(errors).length > 0) {
      throw new BlogError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors);
    }
  }

  private summary(article: BlogArticleEntity, commentCount: number): BlogSummary {
    if (!article.publishedAt) throw new Error('Published article is missing publishedAt');
    return {
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      imageUrl: article.imageUrl,
      imageAlt: article.imageAlt,
      authorName: article.authorName,
      category: { slug: article.category.slug, name: article.category.name },
      tags: [...article.articleTags]
        .sort((left, right) => left.tag.displayOrder - right.tag.displayOrder || left.tag.slug.localeCompare(right.tag.slug))
        .map(({ tag }) => ({ slug: tag.slug, name: tag.name })),
      publishedAt: article.publishedAt.toISOString(),
      commentCount: Math.max(0, Math.trunc(commentCount)),
    };
  }

  private bodyBlock(block: BlogArticleBlockEntity): BlogBodyBlock {
    if (block.type === 'paragraph' || block.type === 'heading') {
      if (!block.text) throw new Error('Text block is incomplete');
      return { type: block.type, text: block.text };
    }
    if (block.type === 'list') return { type: 'list', items: block.listItems.map(({ text }) => text) };
    if (block.type === 'quote') {
      if (!block.text) throw new Error('Quote block is incomplete');
      return { type: 'quote', text: block.text, attribution: block.attribution };
    }
    if (!block.imageUrl || !block.imageAlt) throw new Error('Image block is incomplete');
    return { type: 'image', url: block.imageUrl, alt: block.imageAlt, caption: block.caption };
  }

  private sortNewest(articles: readonly BlogArticleEntity[]): BlogArticleEntity[] {
    return [...articles].sort((left, right) => this.date(right) - this.date(left) || right.id.localeCompare(left.id));
  }

  private compare(left: BlogArticleEntity, right: BlogArticleEntity, sort: BlogListQuery['sort'], counts: ReadonlyMap<string, number>): number {
    if (sort === 'oldest') return this.date(left) - this.date(right) || left.id.localeCompare(right.id);
    if (sort === 'popular') {
      const byCount = (counts.get(right.id) ?? 0) - (counts.get(left.id) ?? 0);
      if (byCount !== 0) return byCount;
    }
    return this.date(right) - this.date(left) || right.id.localeCompare(left.id);
  }

  private date(article: BlogArticleEntity): number {
    return article.publishedAt?.getTime() ?? 0;
  }

  private rethrow(error: unknown): never {
    if (error instanceof BlogError) throw error;
    if (error instanceof TypeORMError) {
      throw new BlogError(HttpStatus.SERVICE_UNAVAILABLE, 'BLOG_UNAVAILABLE', 'Blog content is temporarily unavailable. Please try again later.');
    }
    throw error;
  }
}
