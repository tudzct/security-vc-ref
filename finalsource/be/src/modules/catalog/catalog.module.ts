import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { ProductDetailService } from './product-detail.service';

@Module({ controllers: [CatalogController], providers: [CatalogService, ProductDetailService] })
export class CatalogModule {}
