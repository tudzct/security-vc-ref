import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { sessionEntities } from '../sessions/session.entities';
import { SessionAuthGuard } from '../sessions/session-auth.guard';
import { ProviderObserver } from '../streams/provider-observer';
import { ContentController, ContentAdapterController } from './content.controller';
import { ContentService } from './content.service';
import { ContentSources } from './content-source.service';
@Global()
@Module({ imports: [TypeOrmModule.forFeature(sessionEntities), JwtModule.register({})], controllers: [ContentController, ContentAdapterController], providers: [SessionAuthGuard, ContentService, ContentSources, ProviderObserver], exports: [ContentService] })
export class ContentModule {}
