import { Column, CreateDateColumn, Entity, Index, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BlogCategory } from './blog-category.entity';
import { BlogTag } from './blog-tag.entity';

export type BlogBodyBlock =
  | { type: 'paragraph' | 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string; attribution: string | null }
  | { type: 'image'; url: string; alt: string; caption: string | null };

@Entity('blog_articles')
@Index('uq_blog_articles_slug', ['slug'], { unique: true })
@Index('idx_blog_articles_published_slug', ['isPublished', 'publishedAt', 'id'])
export class BlogArticle {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'slug', type: 'varchar', length: 160, charset: 'ascii', collation: 'ascii_bin' })
  slug!: string;

  @Column({ name: 'title', type: 'varchar', length: 255, charset: 'utf8mb4', collation: 'utf8mb4_0900_ai_ci' })
  title!: string;

  @Column({ name: 'excerpt', type: 'text', charset: 'utf8mb4', collation: 'utf8mb4_0900_ai_ci' })
  excerpt!: string;

  @Column({ name: 'image_url', type: 'varchar', length: 2048, nullable: true })
  imageUrl!: string | null;

  @Column({ name: 'image_alt', type: 'varchar', length: 500, charset: 'utf8mb4', collation: 'utf8mb4_0900_ai_ci' })
  imageAlt!: string;

  @Column({ name: 'author_name', type: 'varchar', length: 160, charset: 'utf8mb4', collation: 'utf8mb4_0900_ai_ci' })
  authorName!: string;

  @Column({ name: 'published_at', type: 'datetime', precision: 3 })
  publishedAt!: Date;

  @Column({ name: 'is_published', type: 'tinyint', width: 1, default: 0 })
  isPublished!: boolean;

  @Column({ name: 'body_blocks', type: 'json' })
  body!: BlogBodyBlock[];

  @Column({ name: 'category_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  categoryId!: string;

  @ManyToOne(() => BlogCategory, (category) => category.articles, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_blog_articles_blog_categories' })
  category!: BlogCategory;

  @ManyToMany(() => BlogTag, (tag) => tag.articles)
  @JoinTable({
    name: 'blog_article_tags',
    joinColumn: { name: 'article_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_blog_article_tags_blog_articles' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_blog_article_tags_blog_tags' },
  })
  tags!: BlogTag[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
