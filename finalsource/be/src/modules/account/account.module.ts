import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { AddressController } from './address.controller';
import { BrowsingHistoryController } from './browsing-history.controller';
import { BrowsingHistoryService } from './browsing-history.service';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CustomerBrowsingHistoryEntryEntity } from './entities/customer-browsing-history-entry.entity';
import { CustomerBrowsingHistoryPreferenceEntity } from './entities/customer-browsing-history-preference.entity';
import { CustomerSavedAddressEntity } from './entities/customer-saved-address.entity';
import { OrderHistoryController } from './order-history.controller';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderItemEntity } from '../checkout/entities/order-item.entity';
import { OrderFulfillmentEntity } from '../checkout/entities/order-fulfillment.entity';
import { CheckoutModule } from '../checkout/checkout.module';
import { OrderReviewEntity } from './entities/order-review.entity';
import { OrderReviewService } from './order-review.service';

@Module({
  imports: [CheckoutModule, TypeOrmModule.forFeature([
    CustomerEntity,
    BrowserSessionEntity,
    CustomerSavedAddressEntity,
    CatalogProductEntity,
    CustomerBrowsingHistoryEntryEntity,
    CustomerBrowsingHistoryPreferenceEntity,
    OrderEntity,
    OrderItemEntity,
    OrderFulfillmentEntity,
    OrderReviewEntity,
  ])],
  controllers: [AccountController, AddressController, BrowsingHistoryController, OrderHistoryController],
  providers: [AccountService, BrowsingHistoryService, OrderReviewService],
})
export class AccountModule {}
