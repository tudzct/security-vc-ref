import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateUc001RegistrationSchema1792340191000 } from './migrations/1792340191000-CreateUc001RegistrationSchema';
import { CreateUc002SessionSchema1792345000000 } from './migrations/1792345000000-CreateUc002SessionSchema';
import { CreateUc003PasswordRecoverySchema1792458800000 } from './migrations/1792458800000-CreateUc003PasswordRecoverySchema';
import { CreateUc004CatalogSchema1792853008556 } from './migrations/1792853008556-CreateUc004CatalogSchema';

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
        migrations: [CreateUc001RegistrationSchema1792340191000, CreateUc002SessionSchema1792345000000, CreateUc003PasswordRecoverySchema1792458800000, CreateUc004CatalogSchema1792853008556],
        migrationsRun: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
