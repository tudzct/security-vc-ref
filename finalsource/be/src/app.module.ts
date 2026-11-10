import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import { validateEnvironment } from './config/environment.validation';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { AuthModule } from './modules/auth/auth.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { CartModule } from './modules/cart/cart.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { TrackingModule } from './modules/tracking/tracking.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { ComparisonModule } from './modules/comparison/comparison.module';
import { AccountModule } from './modules/account/account.module';
import { OrderDetailsModule } from './modules/order-details/order-details.module';
import { OrderReviewsModule } from './modules/order-reviews/order-reviews.module';
import { HelpModule } from './modules/help/help.module';
import { SupportModule } from './modules/support/support.module';
import { BlogModule } from './modules/blog/blog.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, load: [appConfig, databaseConfig], validate: validateEnvironment }),
    DatabaseModule,
    AuthModule,
    CatalogModule,
    CartModule,
    CheckoutModule,
    TrackingModule,
    WishlistModule,
    ComparisonModule,
    AccountModule,
    OrderDetailsModule,
    OrderReviewsModule,
    HelpModule,
    SupportModule,
    BlogModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
