import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { BrowserCart } from '../cart/entities/browser-cart.entity';
import { BrowserCartItem } from '../cart/entities/browser-cart-item.entity';
import { ProductImage } from '../catalog/entities/product-image.entity';
import { Product } from '../catalog/entities/product.entity';
import { ProductVariantImage } from '../catalog/entities/product-variant-image.entity';
import { ProductVariant } from '../catalog/entities/product-variant.entity';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { AccountOrdersController } from './account-orders.controller';
import { AccountOrdersService } from './account-orders.service';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { CheckoutOrderItem } from './entities/checkout-order-item.entity';
import { CheckoutQuoteItem } from './entities/checkout-quote-item.entity';
import { CheckoutQuote } from './entities/checkout-quote.entity';
import { OrderFulfillment } from './entities/order-fulfillment.entity';
import { OrderFulfillmentEvent } from './entities/order-fulfillment-event.entity';
import { OrderReview } from './entities/order-review.entity';
import { OrderDetailsController } from './order-details.controller';
import { OrderDetailsService } from './order-details.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([
    BrowserCart, BrowserCartItem, Product, ProductVariant, ProductImage, ProductVariantImage,
    CheckoutQuote, CheckoutQuoteItem, CheckoutOrder, CheckoutOrderItem, OrderFulfillment, OrderFulfillmentEvent, OrderReview,
  ])],
  controllers: [CheckoutController, AccountOrdersController, OrderDetailsController],
  providers: [CheckoutService, AccountOrdersService, OrderDetailsService],
})
export class CheckoutModule {}
