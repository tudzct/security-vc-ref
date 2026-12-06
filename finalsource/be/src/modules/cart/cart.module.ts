import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { BrowserCartItemEntity } from './entities/browser-cart-item.entity';
import { BrowserCartEntity } from './entities/browser-cart.entity';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';

@Module({
  imports: [TypeOrmModule.forFeature([
    BrowserCartEntity,
    BrowserCartItemEntity,
    CatalogProductEntity,
    CatalogProductImageEntity,
    CatalogProductVariantEntity,
    CatalogVariantImageEntity,
  ])],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
