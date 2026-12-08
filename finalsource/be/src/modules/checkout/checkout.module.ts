import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrowserCartEntity } from '../cart/entities/browser-cart.entity';
import { BrowserCartItemEntity } from '../cart/entities/browser-cart-item.entity';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CatalogProductImageEntity } from '../catalog/entities/catalog-product-image.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CatalogVariantImageEntity } from '../catalog/entities/catalog-variant-image.entity';
import { CheckoutController } from './checkout.controller';
import { CheckoutQuoteItemEntity } from './entities/checkout-quote-item.entity';
import { CheckoutQuoteEntity } from './entities/checkout-quote.entity';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderFulfillmentEntity } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEventEntity } from './entities/order-fulfillment-event.entity';
import { CheckoutService } from './checkout.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([
    BrowserCartEntity, BrowserCartItemEntity, CatalogProductEntity, CatalogProductVariantEntity,
    CatalogProductImageEntity, CatalogVariantImageEntity, CheckoutQuoteEntity, CheckoutQuoteItemEntity,
    OrderEntity, OrderItemEntity, OrderFulfillmentEntity, OrderFulfillmentEventEntity,
  ])],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class CheckoutModule {}
