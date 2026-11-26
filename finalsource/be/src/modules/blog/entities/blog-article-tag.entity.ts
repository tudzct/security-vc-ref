import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { BlogArticleEntity } from './blog-article.entity';
import { BlogTagEntity } from './blog-tag.entity';

@Entity({ name: 'blog_article_tags' })
@Index('idx_blog_article_tags_tag_article', ['tagId', 'articleId'])
export class BlogArticleTagEntity {
  @PrimaryColumn({ name: 'article_id', type: 'char', length: 36, primaryKeyConstraintName: 'pk_blog_article_tags' }) articleId!: string;
  @PrimaryColumn({ name: 'tag_id', type: 'bigint', unsigned: true, primaryKeyConstraintName: 'pk_blog_article_tags' }) tagId!: string;
  @ManyToOne(() => BlogArticleEntity, (article) => article.articleTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id', foreignKeyConstraintName: 'fk_blog_article_tags_article' }) article!: BlogArticleEntity;
  @ManyToOne(() => BlogTagEntity, (tag) => tag.articleTags, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'tag_id', foreignKeyConstraintName: 'fk_blog_article_tags_tag' }) tag!: BlogTagEntity;
}
