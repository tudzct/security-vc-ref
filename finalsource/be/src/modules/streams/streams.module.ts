import { StopMessageService } from './stop-message.service';
import { StreamStopsService } from './stream-stops.service';
import { StreamStopJobs } from './stream-stop-job.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { sessionEntities } from '../sessions/session.entities';
import { SessionAuthGuard } from '../sessions/session-auth.guard';
import { StreamStartJobs } from './stream-job.entity';
import { StreamsService } from './streams.service';
import { StreamsController } from './streams.controller';
import { MediaAuthController } from './media-auth.controller';
import { ProviderObserver } from './provider-observer';
import { ViewerController } from './viewer.controller';
import { ViewerService } from './viewer.service';
@Module({imports:[TypeOrmModule.forFeature([...sessionEntities,StreamStartJobs,StreamStopJobs]),JwtModule.register({})],controllers:[StreamsController,MediaAuthController,ViewerController],providers:[SessionAuthGuard,StreamsService,StreamStopsService,StopMessageService,ProviderObserver,ViewerService]})
export class StreamsModule {}
