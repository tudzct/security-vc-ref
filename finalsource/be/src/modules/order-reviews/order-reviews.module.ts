import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderReviewEntity } from './entities/order-review.entity';
import { OrderReviewController } from './order-review.controller';
import { OrderReviewRequestGuard } from './order-review-request.guard';
import { OrderReviewService } from './order-review.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([OrderEntity, OrderReviewEntity])],
  controllers: [OrderReviewController],
  providers: [OrderReviewService, OrderReviewRequestGuard],
})
export class OrderReviewsModule {}
