import { Column, Entity, Index, ManyToMany, PrimaryColumn } from 'typeorm';
import { BlogArticle } from './blog-article.entity';

@Entity('blog_tags')
@Index('uq_blog_tags_slug', ['slug'], { unique: true })
@Index('uq_blog_tags_display_order', ['displayOrder'], { unique: true })
export class BlogTag {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'slug', type: 'varchar', length: 100, charset: 'ascii', collation: 'ascii_bin' })
  slug!: string;

  @Column({ name: 'name', type: 'varchar', length: 120, charset: 'utf8mb4', collation: 'utf8mb4_0900_ai_ci' })
  name!: string;

  @Column({ name: 'display_order', type: 'int', unsigned: true })
  displayOrder!: number;

  @ManyToMany(() => BlogArticle, (article) => article.tags)
  articles!: BlogArticle[];
}
