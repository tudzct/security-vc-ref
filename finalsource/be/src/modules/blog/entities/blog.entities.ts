import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'blog_categories' })
@Index('uq_blog_categories_slug', ['slug'], { unique: true })
export class BlogCategoryEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ type: 'varchar', length: 100 }) slug!: string;
  @Column({ type: 'varchar', length: 100 }) name!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 }) displayOrder!: number;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}

@Entity({ name: 'blog_tags' })
@Index('uq_blog_tags_slug', ['slug'], { unique: true })
export class BlogTagEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ type: 'varchar', length: 100 }) slug!: string;
  @Column({ type: 'varchar', length: 100 }) name!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 }) displayOrder!: number;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}

export type BlogPublicationStatus = 'DRAFT' | 'PUBLISHED';

@Entity({ name: 'blog_articles' })
@Index('uq_blog_articles_slug', ['slug'], { unique: true })
@Index('idx_blog_articles_publication_published_id', ['publicationStatus', 'publishedAt', 'id'])
export class BlogArticleEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ type: 'varchar', length: 160 }) slug!: string;
  @Column({ type: 'varchar', length: 255 }) title!: string;
  @Column({ type: 'varchar', length: 500 }) excerpt!: string;
  @Column({ name: 'image_url', type: 'varchar', length: 512, nullable: true }) imageUrl!: string | null;
  @Column({ name: 'image_alt', type: 'varchar', length: 255 }) imageAlt!: string;
  @Column({ name: 'author_name', type: 'varchar', length: 160 }) authorName!: string;
  @Column({ name: 'category_id', type: 'char', length: 36 }) categoryId!: string;
  @Column({ name: 'publication_status', type: 'varchar', length: 16, default: 'DRAFT' }) publicationStatus!: BlogPublicationStatus;
  @Column({ name: 'published_at', type: 'datetime', precision: 3, nullable: true }) publishedAt!: Date | null;
  @Column({ name: 'public_comment_count', type: 'int', unsigned: true, default: 0 }) publicCommentCount!: number;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @ManyToOne(() => BlogCategoryEntity, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'category_id' }) category!: BlogCategoryEntity;
}

@Entity({ name: 'blog_article_tags' })
export class BlogArticleTagEntity {
  @PrimaryColumn({ name: 'article_id', type: 'char', length: 36 }) articleId!: string;
  @PrimaryColumn({ name: 'tag_id', type: 'char', length: 36 }) tagId!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 }) displayOrder!: number;
}

export type BlogBlockType = 'paragraph' | 'heading' | 'list' | 'quote' | 'image';

@Entity({ name: 'blog_article_body_blocks' })
export class BlogBodyBlockEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ name: 'article_id', type: 'char', length: 36 }) articleId!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @Column({ type: 'varchar', length: 16 }) type!: BlogBlockType;
  @Column({ type: 'text', nullable: true }) text!: string | null;
  @Column({ type: 'varchar', length: 160, nullable: true }) attribution!: string | null;
  @Column({ type: 'varchar', length: 512, nullable: true }) url!: string | null;
  @Column({ type: 'varchar', length: 255, nullable: true }) alt!: string | null;
  @Column({ type: 'varchar', length: 500, nullable: true }) caption!: string | null;
}

@Entity({ name: 'blog_article_list_items' })
export class BlogListItemEntity {
  @PrimaryColumn({ name: 'block_id', type: 'char', length: 36 }) blockId!: string;
  @PrimaryColumn({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @Column({ type: 'varchar', length: 500 }) text!: string;
}

@Entity({ name: 'blog_gallery_images' })
export class BlogGalleryImageEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ type: 'varchar', length: 512 }) url!: string;
  @Column({ type: 'varchar', length: 255 }) alt!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @Column({ name: 'is_enabled', type: 'boolean', default: true }) isEnabled!: boolean;
}
