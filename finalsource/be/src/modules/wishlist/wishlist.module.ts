import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';
import { BrowserWishlistItemEntity } from './entities/browser-wishlist-item.entity';
import { BrowserWishlistEntity } from './entities/browser-wishlist.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    BrowserWishlistEntity,
    BrowserWishlistItemEntity,
    CatalogProductEntity,
    CatalogProductImageEntity,
    CatalogProductVariantEntity,
    CatalogVariantImageEntity,
  ])],
  controllers: [WishlistController],
  providers: [WishlistService],
})
export class WishlistModule {}
