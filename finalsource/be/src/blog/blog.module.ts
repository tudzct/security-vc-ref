import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { BlogArticle } from './entities/blog-article.entity';
import { BlogCategory } from './entities/blog-category.entity';
import { BlogGalleryImage } from './entities/blog-gallery-image.entity';
import { BlogTag } from './entities/blog-tag.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BlogArticle, BlogCategory, BlogTag, BlogGalleryImage])],
  controllers: [BlogController],
  providers: [BlogService],
})
export class BlogModule {}
