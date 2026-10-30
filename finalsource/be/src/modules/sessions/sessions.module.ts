import { Departures } from './departure.entity';
import { DepartureController } from './departure.controller';
import { DepartureService } from './departure.service';
import { DepartureCleanup } from './departure-cleanup.service';
import { ProviderObserver } from '../streams/provider-observer';
import { RecordingInternalController } from './recording-internal.controller';
import { RecordingController } from './recording.controller';
import { RecordingService } from './recording.service';
import { RecordingWorker } from './recording-worker';
import { BackgroundsController } from './backgrounds.controller';
import { BackgroundsService } from './backgrounds.service';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { sessionEntities } from './session.entities';
import { SessionsController } from './session.controller';
import { SessionAuthGuard } from './session-auth.guard';
import { SessionsService } from './sessions.service';
import { StageController } from './stage.controller';
import { StageService } from './stage.service';
import { ChatMessages } from './chat.entity';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ReactionController } from './reaction.controller';
import { ReactionService } from './reaction.service';
import { PreferencesController } from './preferences.controller';
import { PreferencesService } from './preferences.service';
import { SpotlightController } from './spotlight.controller';
import { SpotlightService } from './spotlight.service';

@Module({ imports: [TypeOrmModule.forFeature([...sessionEntities, ChatMessages, Departures]), JwtModule.register({})], controllers: [DepartureController, RecordingInternalController, RecordingController, BackgroundsController, SessionsController, StageController, ChatController, ReactionController, PreferencesController, SpotlightController], providers: [DepartureService, DepartureCleanup, ProviderObserver, RecordingService, RecordingWorker, BackgroundsService, SessionAuthGuard, SessionsService, StageService, ChatService, ReactionService, PreferencesService, SpotlightService] })
export class SessionsModule {}
