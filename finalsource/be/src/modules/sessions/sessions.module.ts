import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { sessionEntities } from './session.entities';
import { SessionsController } from './session.controller';
import { SessionAuthGuard } from './session-auth.guard';
import { SessionsService } from './sessions.service';

@Module({ imports: [TypeOrmModule.forFeature(sessionEntities), JwtModule.register({})], controllers: [SessionsController], providers: [SessionAuthGuard, SessionsService] })
export class SessionsModule {}
