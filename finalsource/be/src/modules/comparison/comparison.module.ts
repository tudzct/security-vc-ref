import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { ComparisonController } from './comparison.controller';
import { ComparisonService } from './comparison.service';
import { BrowserComparisonItemEntity } from './entities/browser-comparison-item.entity';
import { BrowserComparisonEntity } from './entities/browser-comparison.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    BrowserComparisonEntity,
    BrowserComparisonItemEntity,
    CatalogProductEntity,
    CatalogProductImageEntity,
    CatalogProductVariantEntity,
    CatalogVariantImageEntity,
  ])],
  controllers: [ComparisonController],
  providers: [ComparisonService],
})
export class ComparisonModule {}
