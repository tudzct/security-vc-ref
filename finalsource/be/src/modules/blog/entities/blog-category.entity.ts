import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { BlogArticleEntity } from './blog-article.entity';

@Entity({ name: 'blog_categories' })
export class BlogCategoryEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('varchar', { name: 'slug', length: 160, unique: true })
  slug!: string;

  @Column('varchar', { name: 'name', length: 120 })
  name!: string;

  @Column('int', { name: 'display_order', unsigned: true, default: 0 })
  displayOrder!: number;

  @OneToMany(() => BlogArticleEntity, (article) => article.category)
  articles!: BlogArticleEntity[];
}
