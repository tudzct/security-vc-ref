import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogProductTagEntity } from './entities/catalog-product-tag.entity';
import { CatalogProductEntity } from './entities/catalog-product.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';
import { CatalogProductVariantEntity } from './entities/catalog-product-variant.entity';
import { CatalogProductImageEntity } from './entities/catalog-product-image.entity';
import { CatalogVariantImageEntity } from './entities/catalog-variant-image.entity';
import { CatalogProductAssociationEntity } from './entities/catalog-product-association.entity';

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
    CatalogProductAssociationEntity,
  ])],
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class CatalogModule {}
