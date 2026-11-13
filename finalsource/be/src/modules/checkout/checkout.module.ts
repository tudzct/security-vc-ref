import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShoppingCartEntity } from '../cart/entities/shopping-cart.entity';
import { ShoppingCartItemEntity } from '../cart/entities/shopping-cart-item.entity';
import { CatalogProductVariantEntity } from '../catalog/entities/catalog-product-variant.entity';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { CheckoutQuoteEntity } from './entities/checkout-quote.entity';
import { CheckoutQuoteItemEntity } from './entities/checkout-quote-item.entity';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    ShoppingCartEntity,
    ShoppingCartItemEntity,
    CatalogProductVariantEntity,
    CheckoutQuoteEntity,
    CheckoutQuoteItemEntity,
    OrderEntity,
    OrderItemEntity,
  ])],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class CheckoutModule {}
