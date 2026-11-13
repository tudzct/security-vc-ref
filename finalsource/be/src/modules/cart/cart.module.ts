import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { ShoppingCartEntity } from './entities/shopping-cart.entity';
import { ShoppingCartItemEntity } from './entities/shopping-cart-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    ShoppingCartEntity,
    ShoppingCartItemEntity,
    CatalogProductEntity,
    CatalogProductVariantEntity,
    CatalogProductImageEntity,
    CatalogVariantImageEntity,
  ])],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
