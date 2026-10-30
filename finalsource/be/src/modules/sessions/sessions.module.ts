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

@Module({ imports: [TypeOrmModule.forFeature([...sessionEntities, ChatMessages]), JwtModule.register({})], controllers: [SessionsController, StageController, ChatController, ReactionController], providers: [SessionAuthGuard, SessionsService, StageService, ChatService, ReactionService] })
export class SessionsModule {}
