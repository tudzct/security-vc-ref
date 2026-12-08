import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogProductEntity } from './entities/catalog-product.entity';
import { CatalogProductTagEntity } from './entities/catalog-product-tag.entity';
import { CatalogProductVariantEntity } from './entities/catalog-product-variant.entity';
import { CatalogProductImageEntity } from './entities/catalog-product-image.entity';
import { CatalogVariantImageEntity } from './entities/catalog-variant-image.entity';
import { CatalogProductRecommendationEntity } from './entities/catalog-product-recommendation.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    CatalogCategoryEntity,
    CatalogBrandEntity,
    CatalogTagEntity,
    CatalogProductEntity,
    CatalogProductTagEntity,
    CatalogProductVariantEntity,
    CatalogProductImageEntity,
    CatalogVariantImageEntity,
    CatalogProductRecommendationEntity,
  ])],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
