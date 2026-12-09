import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { BlogArticleEntity } from './blog-article.entity';

@Entity({ name: 'blog_article_body_blocks' })
@Index('uq_blog_article_body_blocks_article_position', ['articleId', 'position'], { unique: true })
export class BlogArticleBodyBlockEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'article_id', length: 36 })
  articleId!: string;

  @ManyToOne(() => BlogArticleEntity, (article) => article.bodyBlocks, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_blog_article_body_blocks_blog_articles' })
  article!: BlogArticleEntity;

  @Column('int', { name: 'position', unsigned: true })
  position!: number;

  @Column('varchar', { name: 'block_type', length: 16 })
  blockType!: 'paragraph' | 'heading' | 'list' | 'quote' | 'image';

  @Column('text', { name: 'text_content', nullable: true })
  textContent!: string | null;

  @Column('json', { name: 'items_json', nullable: true })
  itemsJson!: string[] | null;

  @Column('varchar', { name: 'attribution', length: 255, nullable: true })
  attribution!: string | null;

  @Column('varchar', { name: 'image_url', length: 2048, nullable: true })
  imageUrl!: string | null;

  @Column('varchar', { name: 'image_alt', length: 255, nullable: true })
  imageAlt!: string | null;

  @Column('varchar', { name: 'caption', length: 500, nullable: true })
  caption!: string | null;
}
