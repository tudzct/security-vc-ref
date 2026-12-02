import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { BrowserCartItem } from './entities/browser-cart-item.entity';
import { BrowserCart } from './entities/browser-cart.entity';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';

@Module({
  imports: [TypeOrmModule.forFeature([BrowserCart, BrowserCartItem, Product, ProductVariant, ProductImage, ProductVariantImage])],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
