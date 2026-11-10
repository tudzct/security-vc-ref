import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { BlogArticleEntity, BlogArticleTagEntity, BlogBodyBlockEntity, BlogCategoryEntity, BlogGalleryImageEntity, BlogListItemEntity, BlogTagEntity } from './entities/blog.entities';

@Module({
  imports: [TypeOrmModule.forFeature([BlogCategoryEntity, BlogTagEntity, BlogArticleEntity, BlogArticleTagEntity, BlogBodyBlockEntity, BlogListItemEntity, BlogGalleryImageEntity])],
  controllers: [BlogController],
  providers: [BlogService],
})
export class BlogModule {}
