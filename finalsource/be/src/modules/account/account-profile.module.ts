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

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([CustomerProfileEntity, CustomerSavedAddressEntity, OrderEntity])],
  controllers: [AccountProfileController, OrderHistoryController],
  providers: [AccountProfileService, SavedAddressService, OrderHistoryService],
})
export class AccountProfileModule {}
