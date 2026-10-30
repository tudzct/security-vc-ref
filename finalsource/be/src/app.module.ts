import { ContentModule } from './modules/content/content.module';
import { StreamsModule } from './modules/streams/streams.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import { validateEnvironment } from './config/environment.validation';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { SessionsModule } from './modules/sessions/sessions.module';

@Module({
  imports: [ContentModule, StreamsModule, 
    ConfigModule.forRoot({ isGlobal: true, cache: true, load: [appConfig, databaseConfig], validate: validateEnvironment }),
    DatabaseModule,
    SessionsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
