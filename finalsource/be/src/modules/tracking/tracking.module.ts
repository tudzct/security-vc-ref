import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartModule } from '../cart/cart.module';
import { CheckoutQuoteEntity } from '../checkout/entities/checkout-quote.entity';
import { OrderItemEntity } from '../checkout/entities/order-item.entity';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderFulfillmentEventEntity } from './entities/order-fulfillment-event.entity';
import { TrackingController } from './tracking.controller';
import { TrackingService } from './tracking.service';

@Module({
  imports: [CartModule, TypeOrmModule.forFeature([OrderEntity, OrderItemEntity, CheckoutQuoteEntity, OrderFulfillmentEventEntity])],
  controllers: [TrackingController],
  providers: [TrackingService],
})
export class TrackingModule {}
