import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateRegistrationVerificationSchema1794075000000 } from './migrations/1794075000000-create-registration-verification-schema';
import { AddBrowserSessions1794156000000 } from './migrations/1794156000000-add-browser-sessions';
import { CreatePasswordRecoveryRequests1794240000000 } from './migrations/1794240000000-create-password-recovery-requests';
import { CreateCatalogBrowseSchema1794326400000 } from './migrations/1794326400000-create-catalog-browse-schema';
import { CorrectCatalogProductImageAssociations1794326500000 } from './migrations/1794326500000-correct-catalog-product-image-associations';
import { ExtendCatalogProductDetails1794412800000 } from './migrations/1794412800000-extend-catalog-product-details';
import { CorrectMacBookDetailSeed1794412801000 } from './migrations/1794412801000-correct-macbook-detail-seed';
import { CorrectMacBookDetailContent1794412802000 } from './migrations/1794412802000-correct-macbook-detail-content';
import { CreateShoppingCartSchema1794499200000 } from './migrations/1794499200000-create-shopping-cart-schema';
import { CreateCheckoutAndOrderSchema1794585600000 } from './migrations/1794585600000-create-checkout-and-order-schema';
import { AddOrderFulfillmentTracking1794672000000 } from './migrations/1794672000000-add-order-fulfillment-tracking';
import { CreateWishlistSchema1794758400000 } from './migrations/1794758400000-create-wishlist-schema';
import { CreateComparisonSchema1794844800000 } from './migrations/1794844800000-create-comparison-schema';
import { AddAccountProfile1794931200000 } from './migrations/1794931200000-add-account-profile';
import { CreateCustomerSavedAddresses1795017600000 } from './migrations/1795017600000-create-customer-saved-addresses';
import { CreateBrowsingHistorySchema1795104000000 } from './migrations/1795104000000-create-browsing-history-schema';
import { AddAccountOrderAssociation1795190400000 } from './migrations/1795190400000-add-account-order-association';
import { AddOrderDetailCategorySnapshots1795276800000 } from './migrations/1795276800000-add-order-detail-category-snapshots';
import { CreateOrderReviews1795363200000 } from './migrations/1795363200000-create-order-reviews';
import { CreateSupportRequests1795449600000 } from './migrations/1795449600000-create-support-requests';
import { CreateBlogContentSchema1795536000000 } from './migrations/1795536000000-create-blog-content-schema';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql' as const,
        host: config.getOrThrow<string>('database.host'),
        port: config.getOrThrow<number>('database.port'),
        username: config.getOrThrow<string>('database.username'),
        password: config.getOrThrow<string>('database.password'),
        database: config.getOrThrow<string>('database.database'),
        autoLoadEntities: true,
        synchronize: false,
        migrations: [CreateRegistrationVerificationSchema1794075000000, AddBrowserSessions1794156000000, CreatePasswordRecoveryRequests1794240000000, CreateCatalogBrowseSchema1794326400000, CorrectCatalogProductImageAssociations1794326500000, ExtendCatalogProductDetails1794412800000, CorrectMacBookDetailContent1794412802000, CreateShoppingCartSchema1794499200000, CreateCheckoutAndOrderSchema1794585600000, AddOrderFulfillmentTracking1794672000000, CreateWishlistSchema1794758400000, CreateComparisonSchema1794844800000, AddAccountProfile1794931200000, CreateCustomerSavedAddresses1795017600000, CreateBrowsingHistorySchema1795104000000, AddAccountOrderAssociation1795190400000, AddOrderDetailCategorySnapshots1795276800000, CreateOrderReviews1795363200000, CreateSupportRequests1795449600000, CreateBlogContentSchema1795536000000],
        migrationsRun: true,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
