import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { CatalogBrand } from './entities/catalog-brand.entity';
import { CatalogCategory } from './entities/catalog-category.entity';
import { CatalogTag } from './entities/catalog-tag.entity';
import { Product } from './entities/product.entity';
import { ProductTag } from './entities/product-tag.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogCategory, CatalogBrand, CatalogTag, Product, ProductTag])],
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class CatalogModule {}
