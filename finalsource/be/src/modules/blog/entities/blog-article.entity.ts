import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BlogArticleBodyBlockEntity } from './blog-article-body-block.entity';
import { BlogArticleTagEntity } from './blog-article-tag.entity';
import { BlogCategoryEntity } from './blog-category.entity';

@Entity({ name: 'blog_articles' })
@Index('idx_blog_articles_published_published_at_id', ['isPublished', 'publishedAt', 'id'])
@Index('idx_blog_articles_published_category_published_at_id', ['isPublished', 'categoryId', 'publishedAt', 'id'])
export class BlogArticleEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('varchar', { name: 'slug', length: 160, unique: true })
  slug!: string;

  @Column('varchar', { name: 'title', length: 255 })
  title!: string;

  @Column('text', { name: 'excerpt' })
  excerpt!: string;

  @Column('varchar', { name: 'author_name', length: 160 })
  authorName!: string;

  @Column('varchar', { name: 'image_url', length: 2048, nullable: true })
  imageUrl!: string | null;

  @Column('varchar', { name: 'image_alt', length: 255 })
  imageAlt!: string;

  @Column('char', { name: 'category_id', length: 36 })
  categoryId!: string;

  @ManyToOne(() => BlogCategoryEntity, (category) => category.articles, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_blog_articles_blog_categories' })
  category!: BlogCategoryEntity;

  @Column('datetime', { name: 'published_at', precision: 3 })
  publishedAt!: Date;

  @Column('tinyint', { name: 'is_published', unsigned: true, default: 0 })
  isPublished!: boolean;

  @OneToMany(() => BlogArticleTagEntity, (articleTag) => articleTag.article)
  articleTags!: BlogArticleTagEntity[];

  @OneToMany(() => BlogArticleBodyBlockEntity, (block) => block.article)
  bodyBlocks!: BlogArticleBodyBlockEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
