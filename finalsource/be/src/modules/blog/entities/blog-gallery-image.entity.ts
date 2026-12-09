import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity({ name: 'blog_gallery_images' })
@Index('uq_blog_gallery_images_display_order', ['displayOrder'], { unique: true })
export class BlogGalleryImageEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('varchar', { name: 'url', length: 2048 })
  url!: string;

  @Column('varchar', { name: 'alt', length: 255 })
  alt!: string;

  @Column('tinyint', { name: 'display_order', unsigned: true })
  displayOrder!: number;
}
