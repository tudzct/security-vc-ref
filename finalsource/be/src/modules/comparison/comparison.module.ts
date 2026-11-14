import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogBrandEntity } from '../catalog/entities/catalog-brand.entity';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { ComparisonController } from './comparison.controller';
import { ComparisonService } from './comparison.service';
import { ComparisonEntity } from './entities/comparison.entity';
import { ComparisonItemEntity } from './entities/comparison-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ComparisonEntity, ComparisonItemEntity, CatalogProductEntity, CatalogProductVariantEntity, CatalogBrandEntity, CatalogProductImageEntity, CatalogVariantImageEntity])],
  controllers: [ComparisonController],
  providers: [ComparisonService],
})
export class ComparisonModule {}
