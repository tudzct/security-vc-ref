import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { blogError, BlogHttpException } from './blog-error';
import type { BlogQueryDto, BlogSort } from './dto/blog-query.dto';

export interface Taxonomy { readonly slug: string; readonly name: string }
export interface Summary {
  readonly id: string; readonly slug: string; readonly title: string; readonly excerpt: string;
  readonly imageUrl: string | null; readonly imageAlt: string; readonly authorName: string;
  readonly category: Taxonomy; readonly tags: readonly Taxonomy[]; readonly publishedAt: string; readonly commentCount: number;
}

interface ArticleRow extends Record<string, unknown> {
  id: string; slug: string; title: string; excerpt: string; imageUrl: string | null; imageAlt: string;
  authorName: string; categorySlug: string; categoryName: string; publishedAt: Date | string; commentCount: number | string;
}

@Injectable()
export class BlogService {
  private readonly pageSize = 8;
  constructor(private readonly dataSource: DataSource) {}

  async getMetadata() {
    try {
      const [categories, tags, latestRows, gallery] = await Promise.all([
        this.dataSource.query<Array<{ slug: string; name: string }>>('SELECT slug, name FROM blog_categories ORDER BY display_order ASC, id ASC'),
        this.dataSource.query<Array<{ slug: string; name: string }>>('SELECT slug, name FROM blog_tags ORDER BY display_order ASC, id ASC'),
        this.dataSource.query<ArticleRow[]>(`${this.summarySql()} WHERE a.publication_status = 'PUBLISHED' AND a.published_at <= UTC_TIMESTAMP(3) ORDER BY a.published_at DESC, a.id DESC LIMIT 4`),
        this.dataSource.query<Array<{ url: string; alt: string }>>('SELECT url, alt FROM blog_gallery_images WHERE is_enabled = 1 ORDER BY display_order ASC, id ASC LIMIT 8'),
      ]);
      const latest = await this.attachTags(this.dataSource.manager, latestRows.map((row) => this.mapSummary(row)));
      return { message: 'Blog metadata retrieved.', data: { categories, tags, latest, gallery } };
    } catch (error: unknown) {
      this.rethrowSafe(error);
    }
  }

  async getArticles(query: BlogQueryDto) {
    try {
      return await this.dataSource.transaction('REPEATABLE READ', async (manager) => {
        await this.validateMetadata(manager, query.category, query.tag);
        const { where, parameters } = this.filters(query);
        const order = this.orderBy(query.sort);
        const offset = (query.page - 1) * this.pageSize;
        const rows = await manager.query<ArticleRow[]>(`${this.summarySql()} ${where} ${order} LIMIT ? OFFSET ?`, [...parameters, this.pageSize, offset]);
        const countRows = await manager.query<Array<{ totalItems: string | number }>>(`${this.countSql()} ${where}`, parameters);
        const totalItems = Number(countRows[0]?.totalItems ?? 0);
        const items = await this.attachTags(manager, rows.map((row) => this.mapSummary(row)));
        return { message: 'Blog articles retrieved.', data: { items, page: query.page, pageSize: this.pageSize, totalItems, totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / this.pageSize) } };
      });
    } catch (error: unknown) {
      this.rethrowSafe(error);
    }
  }

  async getArticle(slug: string) {
    try {
      const rows = await this.dataSource.query<ArticleRow[]>(`${this.summarySql()} WHERE a.slug = ? AND a.publication_status = 'PUBLISHED' AND a.published_at <= UTC_TIMESTAMP(3) LIMIT 1`, [slug]);
      if (!rows[0]) throw blogError.notFound();
      const [article] = await this.attachTags(this.dataSource.manager, [this.mapSummary(rows[0])]);
      const blocks = await this.dataSource.query<Array<Record<string, unknown>>>('SELECT id, type, text, attribution, url, alt, caption FROM blog_article_body_blocks WHERE article_id = ? ORDER BY display_order ASC, id ASC', [article.id]);
      const listBlockIds = blocks.filter((block) => block.type === 'list').map((block) => String(block.id));
      const itemsByBlock = new Map<string, string[]>();
      if (listBlockIds.length > 0) {
        const placeholders = listBlockIds.map(() => '?').join(',');
        const listItems = await this.dataSource.query<Array<{ blockId: string; text: string }>>(`SELECT block_id AS blockId, text FROM blog_article_list_items WHERE block_id IN (${placeholders}) ORDER BY block_id ASC, display_order ASC`, listBlockIds);
        for (const item of listItems) itemsByBlock.set(item.blockId, [...(itemsByBlock.get(item.blockId) ?? []), item.text]);
      }
      const body = blocks.map((block) => this.mapBlock(block, itemsByBlock));
      if (!body.some((block) => block.type !== 'image')) throw blogError.unavailable();
      return { message: 'Blog article retrieved.', data: { article: { ...article, body } } };
    } catch (error: unknown) {
      this.rethrowSafe(error);
    }
  }

  private async validateMetadata(manager: EntityManager, category?: string, tag?: string): Promise<void> {
    const errors: Record<string, string[]> = {};
    if (category) {
      const rows = await manager.query<unknown[]>('SELECT id FROM blog_categories WHERE slug = ? LIMIT 1', [category]);
      if (rows.length === 0) errors.category = ['Select a published blog category.'];
    }
    if (tag) {
      const rows = await manager.query<unknown[]>('SELECT id FROM blog_tags WHERE slug = ? LIMIT 1', [tag]);
      if (rows.length === 0) errors.tag = ['Select a published blog tag.'];
    }
    if (Object.keys(errors).length > 0) throw blogError.validation(errors);
  }

  private filters(query: BlogQueryDto): { where: string; parameters: unknown[] } {
    const clauses = ["a.publication_status = 'PUBLISHED'", 'a.published_at <= UTC_TIMESTAMP(3)'];
    const parameters: unknown[] = [];
    if (query.q) { clauses.push("LOCATE(LOWER(?), LOWER(CONCAT(a.title, ' ', a.excerpt))) > 0"); parameters.push(query.q); }
    if (query.category) { clauses.push('c.slug = ?'); parameters.push(query.category); }
    if (query.tag) { clauses.push('EXISTS (SELECT 1 FROM blog_article_tags fat JOIN blog_tags ft ON ft.id = fat.tag_id WHERE fat.article_id = a.id AND ft.slug = ?)'); parameters.push(query.tag); }
    return { where: `WHERE ${clauses.join(' AND ')}`, parameters };
  }

  private orderBy(sort: BlogSort): string {
    switch (sort) {
      case 'newest': return 'ORDER BY a.published_at DESC, a.id DESC';
      case 'oldest': return 'ORDER BY a.published_at ASC, a.id ASC';
      case 'popular': return 'ORDER BY a.public_comment_count DESC, a.published_at DESC, a.id DESC';
      default: throw blogError.validation({ sort: ['Select a supported sort option.'] });
    }
  }

  private summarySql(): string {
    return 'SELECT a.id, a.slug, a.title, a.excerpt, a.image_url AS imageUrl, a.image_alt AS imageAlt, a.author_name AS authorName, c.slug AS categorySlug, c.name AS categoryName, a.published_at AS publishedAt, a.public_comment_count AS commentCount FROM blog_articles a JOIN blog_categories c ON c.id = a.category_id';
  }

  private countSql(): string {
    return 'SELECT COUNT(*) AS totalItems FROM blog_articles a JOIN blog_categories c ON c.id = a.category_id';
  }

  private mapSummary(row: ArticleRow): Summary {
    return { id: row.id, slug: row.slug, title: row.title, excerpt: row.excerpt, imageUrl: row.imageUrl, imageAlt: row.imageAlt, authorName: row.authorName, category: { slug: row.categorySlug, name: row.categoryName }, tags: [], publishedAt: new Date(row.publishedAt).toISOString(), commentCount: Number(row.commentCount) };
  }

  private async attachTags(manager: EntityManager, summaries: readonly Summary[]): Promise<Summary[]> {
    if (summaries.length === 0) return [];
    const placeholders = summaries.map(() => '?').join(',');
    const rows = await manager.query<Array<{ articleId: string; slug: string; name: string }>>(`SELECT at.article_id AS articleId, t.slug, t.name FROM blog_article_tags at JOIN blog_tags t ON t.id = at.tag_id WHERE at.article_id IN (${placeholders}) ORDER BY at.article_id ASC, at.display_order ASC, t.id ASC`, summaries.map((summary) => summary.id));
    const tags = new Map<string, Taxonomy[]>();
    for (const row of rows) tags.set(row.articleId, [...(tags.get(row.articleId) ?? []), { slug: row.slug, name: row.name }]);
    return summaries.map((summary) => ({ ...summary, tags: tags.get(summary.id) ?? [] }));
  }

  private mapBlock(block: Record<string, unknown>, items: ReadonlyMap<string, string[]>): Record<string, unknown> {
    switch (block.type) {
      case 'paragraph': case 'heading': return { type: block.type, text: String(block.text) };
      case 'list': return { type: 'list', items: items.get(String(block.id)) ?? [] };
      case 'quote': return { type: 'quote', text: String(block.text), attribution: typeof block.attribution === 'string' ? block.attribution : null };
      case 'image': return { type: 'image', url: String(block.url), alt: String(block.alt), caption: typeof block.caption === 'string' ? block.caption : null };
      default: throw blogError.unavailable();
    }
  }

  private rethrowSafe(error: unknown): never {
    if (error instanceof BlogHttpException) throw error;
    throw blogError.unavailable();
  }
}
