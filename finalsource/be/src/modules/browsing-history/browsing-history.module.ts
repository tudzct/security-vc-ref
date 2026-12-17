import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { BrowsingHistoryController, BrowsingHistoryGuard } from './browsing-history.controller';
import { BrowsingHistoryEntry, BrowsingHistoryState } from './browsing-history.model';
import { BrowsingHistoryService } from './browsing-history.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([BrowsingHistoryEntry, BrowsingHistoryState])],
  controllers: [BrowsingHistoryController],
  providers: [BrowsingHistoryGuard, BrowsingHistoryService],
})
export class BrowsingHistoryModule {}
