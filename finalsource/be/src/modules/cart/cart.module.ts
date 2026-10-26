import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImageEntity } from '../catalog/entities/product-image.entity';
import { ProductVariantImageEntity } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantEntity } from '../catalog/entities/product-variant.entity';
import { ProductEntity } from '../catalog/entities/product.entity';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { CartTokenService } from './cart-token.service';
import { BrowserCartItemEntity } from './entities/browser-cart-item.entity';
import { BrowserCartEntity } from './entities/browser-cart.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BrowserCartEntity, BrowserCartItemEntity, ProductEntity, ProductVariantEntity, ProductImageEntity, ProductVariantImageEntity])],
  controllers: [CartController],
  providers: [CartService, CartTokenService],
  exports: [CartTokenService],
})
export class CartModule {}
