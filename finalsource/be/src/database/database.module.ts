import { CreatePasswordChangeRateLimits1797300000000 } from './migrations/1797300000000-CreatePasswordChangeRateLimits';
import { CreateAccountAddresses1797400000000 } from './migrations/1797400000000-CreateAccountAddresses';
import { CreateBrowsingHistory1797500000000 } from './migrations/1797500000000-CreateBrowsingHistory';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateRegistration1796227621000 } from './migrations/1796227621000-CreateRegistration';
import { CreateLogin1796300000000 } from './migrations/1796300000000-CreateLogin';
import { CreatePasswordRecovery1796400000000 } from './migrations/1796400000000-CreatePasswordRecovery';
import { CreateCatalog1796500000000 } from './migrations/1796500000000-CreateCatalog';
import { CreateProductDetails1796600000000 } from './migrations/1796600000000-CreateProductDetails';
import { CreateShoppingCart1796700000000 } from './migrations/1796700000000-CreateShoppingCart';
import { CreateCheckout1796800000000 } from './migrations/1796800000000-CreateCheckout';
import { CreateOrderTracking1796900000000 } from './migrations/1796900000000-CreateOrderTracking';
import { CreateWishlists1797000000000 } from './migrations/1797000000000-CreateWishlists';
import { CreateComparisons1797100000000 } from './migrations/1797100000000-CreateComparisons';
import { CreateAccountProfiles1797200000000 } from './migrations/1797200000000-CreateAccountProfiles';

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
        migrations: [CreateRegistration1796227621000, CreateLogin1796300000000, CreatePasswordRecovery1796400000000, CreateCatalog1796500000000, CreateProductDetails1796600000000, CreateShoppingCart1796700000000, CreateCheckout1796800000000, CreateOrderTracking1796900000000, CreateWishlists1797000000000, CreateComparisons1797100000000, CreateAccountProfiles1797200000000, CreatePasswordChangeRateLimits1797300000000, CreateAccountAddresses1797400000000, CreateBrowsingHistory1797500000000],
        migrationsRun: true,
        synchronize: false,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
