import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BlogArticleBlockEntity } from './blog-article-block.entity';
import { BlogArticleTagEntity } from './blog-article-tag.entity';
import { BlogCategoryEntity } from './blog-category.entity';

export type BlogArticleStatus = 'DRAFT' | 'PUBLISHED' | 'REMOVED';

@Entity({ name: 'blog_articles' })
@Index('idx_blog_articles_category_status_published_id', ['categoryId', 'status', 'publishedAt', 'id'])
@Index('idx_blog_articles_status_published_id', ['status', 'publishedAt', 'id'])
@Check('chk_blog_articles_status', "status IN ('DRAFT','PUBLISHED','REMOVED')")
@Check('chk_blog_articles_publication', "status <> 'PUBLISHED' OR published_at IS NOT NULL")
export class BlogArticleEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'slug', type: 'varchar', length: 160, unique: true }) slug!: string;
  @Column({ name: 'title', type: 'varchar', length: 240 }) title!: string;
  @Column({ name: 'excerpt', type: 'varchar', length: 500 }) excerpt!: string;
  @Column({ name: 'image_url', type: 'varchar', length: 512, nullable: true }) imageUrl!: string | null;
  @Column({ name: 'image_alt', type: 'varchar', length: 240 }) imageAlt!: string;
  @Column({ name: 'author_name', type: 'varchar', length: 160 }) authorName!: string;
  @Column({ name: 'category_id', type: 'bigint', unsigned: true }) categoryId!: string;
  @ManyToOne(() => BlogCategoryEntity, (category) => category.articles, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id', foreignKeyConstraintName: 'fk_blog_articles_category' }) category!: BlogCategoryEntity;
  @Column({ name: 'status', type: 'varchar', length: 16, default: 'DRAFT' }) status!: BlogArticleStatus;
  @Column({ name: 'published_at', type: 'datetime', precision: 3, nullable: true }) publishedAt!: Date | null;
  @OneToMany(() => BlogArticleTagEntity, (articleTag) => articleTag.article) articleTags!: BlogArticleTagEntity[];
  @OneToMany(() => BlogArticleBlockEntity, (block) => block.article) blocks!: BlogArticleBlockEntity[];
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
