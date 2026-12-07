import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CustomerProfileEntity } from '../auth/entities/customer-profile.entity';
import { AccountProfileController } from './account-profile.controller';
import { AccountProfileService } from './account-profile.service';
import { SavedAddressService } from './saved-address.service';
import { CustomerSavedAddressEntity } from './entities/customer-saved-address.entity';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([CustomerProfileEntity, CustomerSavedAddressEntity])],
  controllers: [AccountProfileController],
  providers: [AccountProfileService, SavedAddressService],
})
export class AccountProfileModule {}
