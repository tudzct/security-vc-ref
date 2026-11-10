import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CartModule } from '../cart/cart.module';
import { OrderDetailController } from './order-detail.controller';
import { OrderDetailRequestGuard } from './order-detail-request.guard';
import { OrderDetailService } from './order-detail.service';

@Module({
  imports: [AuthModule, CartModule],
  controllers: [OrderDetailController],
  providers: [OrderDetailService, OrderDetailRequestGuard],
})
export class OrderDetailsModule {}
