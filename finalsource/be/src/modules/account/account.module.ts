import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { AddressController } from './address.controller';
import { BrowsingHistoryController } from './browsing-history.controller';
import { BrowsingHistoryService } from './browsing-history.service';
import { CatalogProductEntity } from '../catalog/entities/catalog-product.entity';
import { CustomerBrowsingHistoryEntryEntity } from './entities/customer-browsing-history-entry.entity';
import { CustomerBrowsingHistoryPreferenceEntity } from './entities/customer-browsing-history-preference.entity';
import { CustomerSavedAddressEntity } from './entities/customer-saved-address.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    CustomerEntity,
    BrowserSessionEntity,
    CustomerSavedAddressEntity,
    CatalogProductEntity,
    CustomerBrowsingHistoryEntryEntity,
    CustomerBrowsingHistoryPreferenceEntity,
  ])],
  controllers: [AccountController, AddressController, BrowsingHistoryController],
  providers: [AccountService, BrowsingHistoryService],
})
export class AccountModule {}
