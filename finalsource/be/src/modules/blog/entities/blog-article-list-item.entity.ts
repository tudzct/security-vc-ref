import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { BlogArticleBlockEntity } from './blog-article-block.entity';

@Entity({ name: 'blog_article_list_items' })
@Unique('uq_blog_article_list_items_block_position', ['blockId', 'position'])
export class BlogArticleListItemEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true }) id!: string;
  @Column({ name: 'block_id', type: 'bigint', unsigned: true }) blockId!: string;
  @ManyToOne(() => BlogArticleBlockEntity, (block) => block.listItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'block_id', foreignKeyConstraintName: 'fk_blog_article_list_items_block' }) block!: BlogArticleBlockEntity;
  @Column({ name: 'position', type: 'smallint', unsigned: true }) position!: number;
  @Column({ name: 'text', type: 'varchar', length: 500 }) text!: string;
}
