import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { CatalogBrandEntity } from './entities/catalog-brand.entity';
import { CatalogCategoryEntity } from './entities/catalog-category.entity';
import { CatalogProductEntity } from './entities/catalog-product.entity';
import { CatalogProductTagEntity } from './entities/catalog-product-tag.entity';
import { CatalogTagEntity } from './entities/catalog-tag.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    CatalogCategoryEntity,
    CatalogBrandEntity,
    CatalogTagEntity,
    CatalogProductEntity,
    CatalogProductTagEntity,
  ])],
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class CatalogModule {}
