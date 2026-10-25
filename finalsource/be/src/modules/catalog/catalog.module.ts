import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController, ProductsController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';
import { ProductTagEntity } from './entities/product-tag.entity';
import { ProductEntity } from './entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogCategoryEntity, CatalogBrandEntity, CatalogTagEntity, ProductEntity, ProductTagEntity])],
  controllers: [CatalogController, ProductsController],
  providers: [CatalogService],
})
export class CatalogModule {}
