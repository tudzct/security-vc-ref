import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CatalogModule } from '../catalog/catalog.module';
import { CustomerBrowsingHistoryEntryEntity } from './entities/customer-browsing-history-entry.entity';
import { CustomerBrowsingHistoryPreferenceEntity } from './entities/customer-browsing-history-preference.entity';
import { BrowsingHistoryController } from './browsing-history.controller';
import { BrowsingHistoryService } from './browsing-history.service';

@Module({
  imports: [AuthModule, CatalogModule, TypeOrmModule.forFeature([CustomerBrowsingHistoryEntryEntity, CustomerBrowsingHistoryPreferenceEntity])],
  controllers: [BrowsingHistoryController],
  providers: [BrowsingHistoryService],
})
export class BrowsingHistoryModule {}
