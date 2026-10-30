import { CreateUc17Departures1793384400000 } from './migrations/1793384400000-create-uc17-departures';
import { approvedTlsOptions } from '../config/tls-policy';
import { CreateUc09ChatMessages1793278285876 } from './migrations/1793278285876-create-uc09-chat-messages';
import { CreateUc04StreamStopJobs1793180000000 } from './migrations/1793180000000-create-uc04';
import { readFileSync } from 'node:fs';
import { CreateUc03StreamStartJobs1793173126000 } from './migrations/1793173126000-create-uc03';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateUc02SessionJoinAndState1793130800000 } from './migrations/1793130800000-create-uc02';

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
        timezone: 'Z',
        supportBigNumbers: true,
        bigNumberStrings: true,
        ssl: { ...approvedTlsOptions, ca: readFileSync('/run/tls/ca.crt'), rejectUnauthorized: true },
        migrations: [CreateUc17Departures1793384400000, CreateUc04StreamStopJobs1793180000000, CreateUc03StreamStartJobs1793173126000, CreateUc02SessionJoinAndState1793130800000, CreateUc09ChatMessages1793278285876],
        migrationsRun: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
