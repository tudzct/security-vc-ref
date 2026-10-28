import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountProfileController } from './account-profile.controller';
import { AccountProfileService } from './account-profile.service';
import { ProfileRequestGuard } from './profile-request.guard';
import { AccountAddressController } from './account-address.controller';
import { AccountAddressRequestGuard } from './account-address-request.guard';
import { AccountAddressService } from './account-address.service';
import { AccountAddressEntity } from './entities/account-address.entity';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([CustomerEntity, AccountAddressEntity])],
  controllers: [AccountProfileController, AccountAddressController],
  providers: [AccountProfileService, ProfileRequestGuard, AccountAddressService, AccountAddressRequestGuard],
})
export class AccountModule {}
