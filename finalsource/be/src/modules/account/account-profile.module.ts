import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CustomerProfileEntity } from '../auth/entities/customer-profile.entity';
import { AccountProfileController } from './account-profile.controller';
import { AccountProfileService } from './account-profile.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([CustomerProfileEntity])],
  controllers: [AccountProfileController],
  providers: [AccountProfileService],
})
export class AccountProfileModule {}
