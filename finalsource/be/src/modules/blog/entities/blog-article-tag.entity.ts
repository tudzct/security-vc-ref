import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, Unique } from 'typeorm';
import { BlogArticleEntity } from './blog-article.entity';
import { BlogTagEntity } from './blog-tag.entity';

@Entity({ name: 'blog_article_tags' })
@Unique('uq_blog_article_tags_article_tag', ['articleId', 'tagId'])
export class BlogArticleTagEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'article_id', length: 36 })
  articleId!: string;

  @ManyToOne(() => BlogArticleEntity, (article) => article.articleTags, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_blog_article_tags_blog_articles' })
  article!: BlogArticleEntity;

  @Column('char', { name: 'tag_id', length: 36 })
  tagId!: string;

  @ManyToOne(() => BlogTagEntity, (tag) => tag.articleTags, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tag_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_blog_article_tags_blog_tags' })
  tag!: BlogTagEntity;

  @Column('int', { name: 'display_order', unsigned: true, default: 0 })
  displayOrder!: number;
}
