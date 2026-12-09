import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import mailConfig from './config/mail.config';
import { validateEnvironment } from './config/environment.validation';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { AuthModule } from './modules/auth/auth.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { CartModule } from './modules/cart/cart.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { ComparisonModule } from './modules/comparison/comparison.module';
import { AccountProfileModule } from './modules/account/account-profile.module';
import { BrowsingHistoryModule } from './modules/account/browsing-history.module';
import { HelpModule } from './modules/help/help.module';
import { BlogModule } from './modules/blog/blog.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, load: [appConfig, databaseConfig, mailConfig], validate: validateEnvironment }),
    DatabaseModule,
    AuthModule,
    CatalogModule,
    CartModule,
    CheckoutModule,
    WishlistModule,
    ComparisonModule,
    AccountProfileModule,
    BrowsingHistoryModule,
    HelpModule,
    BlogModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
