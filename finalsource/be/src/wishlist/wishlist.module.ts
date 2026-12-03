import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { BrowserWishlistItem } from './entities/browser-wishlist-item.entity';
import { BrowserWishlist } from './entities/browser-wishlist.entity';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';

@Module({
  imports: [TypeOrmModule.forFeature([BrowserWishlist, BrowserWishlistItem, Product, ProductVariant, ProductImage, ProductVariantImage])],
  controllers: [WishlistController],
  providers: [WishlistService],
})
export class WishlistModule {}
