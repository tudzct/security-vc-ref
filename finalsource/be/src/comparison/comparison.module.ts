import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogBrand } from '../catalog/entities/catalog-brand.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantSpecification } from '../catalog/entities/product-variant-specification.entity';
import { BrowserComparisonItem } from './entities/browser-comparison-item.entity';
import { BrowserComparison } from './entities/browser-comparison.entity';
import { ComparisonController } from './comparison.controller';
import { ComparisonService } from './comparison.service';

@Module({
  imports: [TypeOrmModule.forFeature([
    BrowserComparison,
    BrowserComparisonItem,
    CatalogBrand,
    Product,
    ProductImage,
    ProductVariant,
    ProductVariantImage,
    ProductVariantSpecification,
  ])],
  controllers: [ComparisonController],
  providers: [ComparisonService],
})
export class ComparisonModule {}
