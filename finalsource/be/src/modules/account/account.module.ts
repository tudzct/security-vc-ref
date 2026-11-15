import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { AddressController } from './address.controller';
import { CustomerSavedAddressEntity } from './entities/customer-saved-address.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity, BrowserSessionEntity, CustomerSavedAddressEntity])],
  controllers: [AccountController, AddressController],
  providers: [AccountService],
})
export class AccountModule {}
