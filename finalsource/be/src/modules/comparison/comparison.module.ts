import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogBrandEntity } from '../catalog/entities/catalog-brand.entity';
import { ProductImageEntity } from '../catalog/entities/product-image.entity';
import { ProductVariantImageEntity } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantEntity } from '../catalog/entities/product-variant.entity';
import { ProductEntity } from '../catalog/entities/product.entity';
import { ComparisonController } from './comparison.controller';
import { ComparisonService } from './comparison.service';
import { ComparisonTokenService } from './comparison-token.service';
import { BrowserComparisonItemEntity } from './entities/browser-comparison-item.entity';
import { BrowserComparisonEntity } from './entities/browser-comparison.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BrowserComparisonEntity, BrowserComparisonItemEntity, ProductEntity, ProductVariantEntity, ProductImageEntity, ProductVariantImageEntity, CatalogBrandEntity])],
  controllers: [ComparisonController],
  providers: [ComparisonService, ComparisonTokenService],
})
export class ComparisonModule {}
