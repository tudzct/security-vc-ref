import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogController } from './blog.controller';
import { BlogCommentCountProvider } from './blog-comment-count.provider';
import { BlogService } from './blog.service';
import { BlogArticleBodyBlockEntity } from './entities/blog-article-body-block.entity';
import { BlogArticleEntity } from './entities/blog-article.entity';
import { BlogArticleTagEntity } from './entities/blog-article-tag.entity';
import { BlogCategoryEntity } from './entities/blog-category.entity';
import { BlogGalleryImageEntity } from './entities/blog-gallery-image.entity';
import { BlogTagEntity } from './entities/blog-tag.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    BlogArticleEntity,
    BlogArticleBodyBlockEntity,
    BlogArticleTagEntity,
    BlogCategoryEntity,
    BlogGalleryImageEntity,
    BlogTagEntity,
  ])],
  controllers: [BlogController],
  providers: [BlogCommentCountProvider, BlogService],
})
export class BlogModule {}
