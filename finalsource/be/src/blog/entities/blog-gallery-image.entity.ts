import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('blog_gallery_images')
@Index('uq_blog_gallery_images_display_order', ['displayOrder'], { unique: true })
export class BlogGalleryImage {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'image_url', type: 'varchar', length: 2048 })
  url!: string;

  @Column({ name: 'image_alt', type: 'varchar', length: 500, charset: 'utf8mb4', collation: 'utf8mb4_0900_ai_ci' })
  alt!: string;

  @Column({ name: 'display_order', type: 'tinyint', unsigned: true })
  displayOrder!: number;
}
