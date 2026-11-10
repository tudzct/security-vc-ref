import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateRegistrationVerificationSchema1794075000000 } from './migrations/1794075000000-create-registration-verification-schema';
import { AddBrowserSessions1794156000000 } from './migrations/1794156000000-add-browser-sessions';
import { CreatePasswordRecoveryRequests1794240000000 } from './migrations/1794240000000-create-password-recovery-requests';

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
        migrations: [CreateRegistrationVerificationSchema1794075000000, AddBrowserSessions1794156000000, CreatePasswordRecoveryRequests1794240000000],
        migrationsRun: true,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
