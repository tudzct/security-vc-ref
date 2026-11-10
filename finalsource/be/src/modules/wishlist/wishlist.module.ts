import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImageEntity } from '../catalog/entities/product-image.entity';
import { ProductVariantImageEntity } from '../catalog/entities/product-variant-image.entity';
import { ProductVariantEntity } from '../catalog/entities/product-variant.entity';
import { ProductEntity } from '../catalog/entities/product.entity';
import { BrowserWishlistItemEntity } from './entities/browser-wishlist-item.entity';
import { BrowserWishlistEntity } from './entities/browser-wishlist.entity';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';
import { WishlistTokenService } from './wishlist-token.service';

@Module({
  imports: [TypeOrmModule.forFeature([BrowserWishlistEntity, BrowserWishlistItemEntity, ProductEntity, ProductVariantEntity, ProductImageEntity, ProductVariantImageEntity])],
  controllers: [WishlistController],
  providers: [WishlistService, WishlistTokenService],
})
export class WishlistModule {}
