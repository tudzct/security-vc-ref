import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CustomerProfileEntity } from '../auth/entities/customer-profile.entity';
import { AccountProfileController } from './account-profile.controller';
import { AccountProfileService } from './account-profile.service';
import { SavedAddressService } from './saved-address.service';
import { CustomerSavedAddressEntity } from './entities/customer-saved-address.entity';
import { OrderHistoryController } from './order-history.controller';
import { OrderHistoryService } from './order-history.service';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderReviewEntity } from './entities/order-review.entity';
import { OrderReviewController } from './order-review.controller';
import { OrderReviewService } from './order-review.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([CustomerProfileEntity, CustomerSavedAddressEntity, OrderEntity, OrderReviewEntity])],
  controllers: [AccountProfileController, OrderHistoryController, OrderReviewController],
  providers: [AccountProfileService, SavedAddressService, OrderHistoryService, OrderReviewService],
})
export class AccountProfileModule {}
