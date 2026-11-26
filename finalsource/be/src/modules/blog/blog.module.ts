import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogCommentCountReader } from './blog-comment-count.reader';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { BlogArticleBlockEntity } from './entities/blog-article-block.entity';
import { BlogArticleListItemEntity } from './entities/blog-article-list-item.entity';
import { BlogArticleTagEntity } from './entities/blog-article-tag.entity';
import { BlogArticleEntity } from './entities/blog-article.entity';
import { BlogCategoryEntity } from './entities/blog-category.entity';
import { BlogGalleryImageEntity } from './entities/blog-gallery-image.entity';
import { BlogTagEntity } from './entities/blog-tag.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    BlogArticleEntity,
    BlogArticleBlockEntity,
    BlogArticleListItemEntity,
    BlogArticleTagEntity,
    BlogCategoryEntity,
    BlogTagEntity,
    BlogGalleryImageEntity,
  ])],
  controllers: [BlogController],
  providers: [BlogService, BlogCommentCountReader],
})
export class BlogModule {}
