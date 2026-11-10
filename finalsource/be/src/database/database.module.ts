import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateUc001RegistrationSchema1792340191000 } from './migrations/1792340191000-CreateUc001RegistrationSchema';
import { CreateUc002SessionSchema1792345000000 } from './migrations/1792345000000-CreateUc002SessionSchema';
import { CreateUc003PasswordRecoverySchema1792458800000 } from './migrations/1792458800000-CreateUc003PasswordRecoverySchema';
import { CreateUc004CatalogSchema1792853008556 } from './migrations/1792853008556-CreateUc004CatalogSchema';
import { ExtendCatalogForUc005ProductDetails1792905167163 } from './migrations/1792905167163-ExtendCatalogForUc005ProductDetails';
import { CreateUc006CartSchema1792912050000 } from './migrations/1792912050000-CreateUc006CartSchema';
import { CreateUc007CheckoutOrderSchema1792938000000 } from './migrations/1792938000000-CreateUc007CheckoutOrderSchema';
import { AddUc008OrderTrackingSchema1792985570000 } from './migrations/1792985570000-AddUc008OrderTrackingSchema';
import { CreateUc009WishlistSchema1793022762000 } from './migrations/1793022762000-CreateUc009WishlistSchema';
import { CreateUc010ComparisonSchema1793065211088 } from './migrations/1793065211088-CreateUc010ComparisonSchema';
import { AddUc011AccountProfileSchema1793080912063 } from './migrations/1793080912063-AddUc011AccountProfileSchema';
import { ExtendAuthForUc012ChangePassword1793122150000 } from './migrations/1793122150000-ExtendAuthForUc012ChangePassword';
import { CreateUc013AccountAddressesSchema1793159100000 } from './migrations/1793159100000-CreateUc013AccountAddressesSchema';
import { CreateUc014BrowsingHistorySchema1793185000000 } from './migrations/1793185000000-CreateUc014BrowsingHistorySchema';
import { AddUc015AccountOrderOwnership1793330000000 } from './migrations/1793330000000-AddUc015AccountOrderOwnership';
import { AddUc016OrderDetailSnapshots1793412212000 } from './migrations/1793412212000-AddUc016OrderDetailSnapshots';
import { CreateUc017OrderReviews1793500000000 } from './migrations/1793500000000-CreateUc017OrderReviews';
import { CreateUc019SupportRequests1793580000000 } from './migrations/1793580000000-CreateUc019SupportRequests';
import { CreateUc020BlogSchema1793660000000 } from './migrations/1793660000000-CreateUc020BlogSchema';
import { RefineUc020BlogAssets1793661000000 } from './migrations/1793661000000-RefineUc020BlogAssets';
import { VersionUc020BlogAssetUrls1793662000000 } from './migrations/1793662000000-VersionUc020BlogAssetUrls';
import { AlignUc020BodyImage1793663000000 } from './migrations/1793663000000-AlignUc020BodyImage';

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
        logging: false,
        migrations: [CreateUc001RegistrationSchema1792340191000, CreateUc002SessionSchema1792345000000, CreateUc003PasswordRecoverySchema1792458800000, CreateUc004CatalogSchema1792853008556, ExtendCatalogForUc005ProductDetails1792905167163, CreateUc006CartSchema1792912050000, CreateUc007CheckoutOrderSchema1792938000000, AddUc008OrderTrackingSchema1792985570000, CreateUc009WishlistSchema1793022762000, CreateUc010ComparisonSchema1793065211088, AddUc011AccountProfileSchema1793080912063, ExtendAuthForUc012ChangePassword1793122150000, CreateUc013AccountAddressesSchema1793159100000, CreateUc014BrowsingHistorySchema1793185000000, AddUc015AccountOrderOwnership1793330000000, AddUc016OrderDetailSnapshots1793412212000, CreateUc017OrderReviews1793500000000, CreateUc019SupportRequests1793580000000, CreateUc020BlogSchema1793660000000, RefineUc020BlogAssets1793661000000, VersionUc020BlogAssetUrls1793662000000, AlignUc020BodyImage1793663000000],
        migrationsRun: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
