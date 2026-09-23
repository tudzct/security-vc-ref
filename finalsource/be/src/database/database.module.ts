import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateUc001RegistrationSchema1790039000000 } from './uc001.migration';
import { CreateUc002CustomerSessions1790082000000 } from './uc002.migration';
import { CreateUc003PasswordRecoveryRequests1790140800000 } from './uc003.migration';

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
        migrationsRun: true,
        migrations: [CreateUc001RegistrationSchema1790039000000, CreateUc002CustomerSessions1790082000000, CreateUc003PasswordRecoveryRequests1790140800000],
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
