import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountProfileController } from './account-profile.controller';
import { AccountProfileService } from './account-profile.service';
import { ProfileRequestGuard } from './profile-request.guard';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([CustomerEntity])],
  controllers: [AccountProfileController],
  providers: [AccountProfileService, ProfileRequestGuard],
})
export class AccountModule {}
