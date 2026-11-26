import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'blog_gallery_images' })
@Index('idx_blog_gallery_images_active_display_id', ['active', 'displayOrder', 'id'])
export class BlogGalleryImageEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true }) id!: string;
  @Column({ name: 'url', type: 'varchar', length: 512 }) url!: string;
  @Column({ name: 'alt', type: 'varchar', length: 240 }) alt!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 }) displayOrder!: number;
  @Column({ name: 'active', type: 'boolean', default: true }) active!: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
