import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController, ProductsController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';
import { ProductTagEntity } from './entities/product-tag.entity';
import { ProductEntity } from './entities/product.entity';
import { ProductAssociationEntity } from './entities/product-association.entity';
import { ProductContentItemEntity } from './entities/product-content-item.entity';
import { ProductImageEntity } from './entities/product-image.entity';
import { ProductVariantImageEntity } from './entities/product-variant-image.entity';
import { ProductVariantSpecificationEntity } from './entities/product-variant-specification.entity';
import { ProductVariantEntity } from './entities/product-variant.entity';
import { ProductDetailService } from './product-detail.service';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogCategoryEntity, CatalogBrandEntity, CatalogTagEntity, ProductEntity, ProductTagEntity, ProductAssociationEntity, ProductContentItemEntity, ProductImageEntity, ProductVariantEntity, ProductVariantImageEntity, ProductVariantSpecificationEntity])],
  controllers: [CatalogController, ProductsController],
  providers: [CatalogService, ProductDetailService],
})
export class CatalogModule {}
