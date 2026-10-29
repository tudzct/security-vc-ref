import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountProfileController } from './account-profile.controller';
import { AccountProfileService } from './account-profile.service';
import { ProfileRequestGuard } from './profile-request.guard';
import { AccountAddressController } from './account-address.controller';
import { AccountAddressRequestGuard } from './account-address-request.guard';
import { AccountAddressService } from './account-address.service';
import { AccountAddressEntity } from './entities/account-address.entity';
import { ProductEntity } from '../catalog/entities/product.entity';
import { BrowsingHistoryController } from './browsing-history.controller';
import { BrowsingHistoryRequestGuard } from './browsing-history-request.guard';
import { BrowsingHistoryService } from './browsing-history.service';
import { BrowsingHistoryEntryEntity } from './entities/browsing-history-entry.entity';
import { BrowsingHistoryStateEntity } from './entities/browsing-history-state.entity';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderItemEntity } from '../checkout/entities/order-item.entity';
import { AccountOrderController } from './account-order.controller';
import { AccountOrderService } from './account-order.service';
import { AccountOrderRequestGuard } from './account-order-request.guard';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([CustomerEntity, AccountAddressEntity, BrowsingHistoryStateEntity, BrowsingHistoryEntryEntity, ProductEntity, OrderEntity, OrderItemEntity])],
  controllers: [AccountProfileController, AccountAddressController, BrowsingHistoryController, AccountOrderController],
  providers: [AccountProfileService, ProfileRequestGuard, AccountAddressService, AccountAddressRequestGuard, BrowsingHistoryService, BrowsingHistoryRequestGuard, AccountOrderService, AccountOrderRequestGuard],
})
export class AccountModule {}
