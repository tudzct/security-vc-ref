import { Check, Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { BlogArticleEntity } from './blog-article.entity';
import { BlogArticleListItemEntity } from './blog-article-list-item.entity';

export type BlogBlockType = 'paragraph' | 'heading' | 'list' | 'quote' | 'image';

@Entity({ name: 'blog_article_blocks' })
@Unique('uq_blog_article_blocks_article_position', ['articleId', 'position'])
@Check('chk_blog_article_blocks_type', "type IN ('paragraph','heading','list','quote','image')")
export class BlogArticleBlockEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true }) id!: string;
  @Column({ name: 'article_id', type: 'char', length: 36 }) articleId!: string;
  @ManyToOne(() => BlogArticleEntity, (article) => article.blocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id', foreignKeyConstraintName: 'fk_blog_article_blocks_article' }) article!: BlogArticleEntity;
  @Column({ name: 'position', type: 'smallint', unsigned: true }) position!: number;
  @Column({ name: 'type', type: 'varchar', length: 16 }) type!: BlogBlockType;
  @Column({ name: 'text', type: 'text', nullable: true }) text!: string | null;
  @Column({ name: 'attribution', type: 'varchar', length: 240, nullable: true }) attribution!: string | null;
  @Column({ name: 'image_url', type: 'varchar', length: 512, nullable: true }) imageUrl!: string | null;
  @Column({ name: 'image_alt', type: 'varchar', length: 240, nullable: true }) imageAlt!: string | null;
  @Column({ name: 'caption', type: 'varchar', length: 500, nullable: true }) caption!: string | null;
  @OneToMany(() => BlogArticleListItemEntity, (item) => item.block) listItems!: BlogArticleListItemEntity[];
}
