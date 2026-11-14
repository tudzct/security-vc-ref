import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { WishlistItemEntity } from './entities/wishlist-item.entity';
import { WishlistEntity } from './entities/wishlist.entity';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';

@Module({
  imports: [TypeOrmModule.forFeature([
    WishlistEntity,
    WishlistItemEntity,
    CatalogProductEntity,
    CatalogProductVariantEntity,
    CatalogProductImageEntity,
    CatalogVariantImageEntity,
  ])],
  controllers: [WishlistController],
  providers: [WishlistService],
})
export class WishlistModule {}
