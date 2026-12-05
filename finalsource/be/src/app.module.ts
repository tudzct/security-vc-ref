import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import { validateEnvironment } from './config/environment.validation';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { AuthModule } from './auth/auth.module';
import { CatalogModule } from './catalog/catalog.module';
import { CartModule } from './cart/cart.module';
import { CheckoutModule } from './checkout/checkout.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { ComparisonModule } from './comparison/comparison.module';
import { AccountProfileModule } from './account-profile/account-profile.module';
import { SavedAddressModule } from './saved-addresses/saved-address.module';
import { BrowsingHistoryModule } from './browsing-history/browsing-history.module';
import { HelpModule } from './help/help.module';
import { SupportModule } from './support/support.module';
import { BlogModule } from './blog/blog.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, load: [appConfig, databaseConfig], validate: validateEnvironment }),
    DatabaseModule,
    AuthModule,
    CatalogModule,
    CartModule,
    CheckoutModule,
    WishlistModule,
    ComparisonModule,
    AccountProfileModule,
    SavedAddressModule,
    BrowsingHistoryModule,
    HelpModule,
    SupportModule,
    BlogModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
