import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateUc001RegistrationTables1796118500000 } from '../auth/migrations/20261201-create-uc001-registration-tables';
import { ExpandRateLimitLoginActionGroup1796184253211 } from '../auth/migrations/20261202-expand-rate-limit-login-action-group';
import { AddPasswordRecoveryState1796260000000 } from '../auth/migrations/20261203-add-password-recovery-state';
import { CreateUc013SavedAddresses1796349287515 } from '../saved-addresses/migrations/20261204-create-uc013-saved-addresses';
import { CreateUc004CatalogTables1796364000000 } from '../catalog/migrations/20261204-create-uc004-catalog-tables';
import { ExpandUc005ProductDetailCatalog1796448000000 } from '../catalog/migrations/20261205-expand-uc005-product-detail-catalog';
import { CreateUc006BrowserCartTables1796515200000 } from '../cart/migrations/20261206-create-uc006-browser-cart-tables';
import { CreateUc007CheckoutOrderTables1796601600000 } from '../checkout/migrations/20261207-create-uc007-checkout-order-tables';
import { CreateUc008OrderTrackingTables1796688000000 } from '../checkout/migrations/20261208-create-uc008-order-tracking-tables';
import { CreateUc009WishlistTables1796860800000 } from '../wishlist/migrations/20261209-create-uc009-wishlist-tables';
import { CreateUc010ComparisonTables1796947200000 } from '../comparison/migrations/20261210-create-uc010-comparison-tables';
import { AddUc011CustomerProfileFields1797033600000 } from '../account-profile/migrations/20261211-add-uc011-customer-profile-fields';
import { AddUc012PasswordChangeRateLimitGroups1797120000000 } from '../auth/migrations/20261204-add-uc012-password-change-rate-limit-groups';
import { CreateUc014BrowsingHistoryTables1797120000001 } from '../browsing-history/migrations/20261212-create-uc014-browsing-history-tables';
import { AddUc015CheckoutAccountOwnership1797292800000 } from '../checkout/migrations/20261215-add-uc015-checkout-account-ownership';
import { CreateUc017OrderReviews1796369147517 } from '../checkout/migrations/20261204-create-uc017-order-reviews';
import { CreateUc019SupportRequests1797638400000 } from '../support/migrations/20261219-create-uc019-support-requests';
import { CreateUc020BlogContentTables1797638400001 } from '../blog/migrations/20261206-create-uc020-blog-content-tables';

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
        migrations: [CreateUc001RegistrationTables1796118500000, ExpandRateLimitLoginActionGroup1796184253211, AddPasswordRecoveryState1796260000000, CreateUc013SavedAddresses1796349287515, CreateUc004CatalogTables1796364000000, ExpandUc005ProductDetailCatalog1796448000000, CreateUc006BrowserCartTables1796515200000, CreateUc007CheckoutOrderTables1796601600000, CreateUc008OrderTrackingTables1796688000000, CreateUc009WishlistTables1796860800000, CreateUc010ComparisonTables1796947200000, AddUc011CustomerProfileFields1797033600000, AddUc012PasswordChangeRateLimitGroups1797120000000, CreateUc014BrowsingHistoryTables1797120000001, AddUc015CheckoutAccountOwnership1797292800000, CreateUc017OrderReviews1796369147517, CreateUc019SupportRequests1797638400000, CreateUc020BlogContentTables1797638400001],
        migrationsRun: true,
        synchronize: false,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
