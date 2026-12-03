import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { BrowsingHistoryController } from './browsing-history.controller';
import { BrowsingHistoryService } from './browsing-history.service';
import { BrowsingHistoryEntry } from './entities/browsing-history-entry.entity';
import { BrowsingHistoryState } from './entities/browsing-history-state.entity';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([BrowsingHistoryState, BrowsingHistoryEntry])],
  controllers: [BrowsingHistoryController],
  providers: [BrowsingHistoryService],
})
export class BrowsingHistoryModule {}
