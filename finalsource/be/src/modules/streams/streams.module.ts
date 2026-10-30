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
@Module({imports:[TypeOrmModule.forFeature([...sessionEntities,StreamStartJobs]),JwtModule.register({})],controllers:[StreamsController,MediaAuthController],providers:[SessionAuthGuard,StreamsService,ProviderObserver]})
export class StreamsModule {}
