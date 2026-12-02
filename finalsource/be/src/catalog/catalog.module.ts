import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { ProductDetailsController } from './product-details.controller';
import { ProductDetailsService } from './product-details.service';
import { CatalogService } from './catalog.service';
import { CatalogBrand } from './entities/catalog-brand.entity';
import { CatalogCategory } from './entities/catalog-category.entity';
import { CatalogTag } from './entities/catalog-tag.entity';
import { Product } from './entities/product.entity';
import { ProductTag } from './entities/product-tag.entity';
import { ProductVariant } from './entities/product-variant.entity';
import { ProductImage } from './entities/product-image.entity';
import { ProductVariantImage } from './entities/product-variant-image.entity';
import { ProductVariantSpecification } from './entities/product-variant-specification.entity';
import { ProductContentItem } from './entities/product-content-item.entity';
import { ProductRecommendation } from './entities/product-recommendation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogCategory, CatalogBrand, CatalogTag, Product, ProductTag, ProductVariant, ProductImage, ProductVariantImage, ProductVariantSpecification, ProductContentItem, ProductRecommendation])],
  controllers: [CatalogController, ProductDetailsController],
  providers: [CatalogService, ProductDetailsService],
})
export class CatalogModule {}
