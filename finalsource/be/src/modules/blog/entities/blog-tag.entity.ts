import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { BlogArticleTagEntity } from './blog-article-tag.entity';

@Entity({ name: 'blog_tags' })
@Index('idx_blog_tags_display_order_id', ['displayOrder', 'id'])
export class BlogTagEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true }) id!: string;
  @Column({ name: 'slug', type: 'varchar', length: 128, unique: true }) slug!: string;
  @Column({ name: 'name', type: 'varchar', length: 160 }) name!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 }) displayOrder!: number;
  @OneToMany(() => BlogArticleTagEntity, (articleTag) => articleTag.tag) articleTags!: BlogArticleTagEntity[];
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
