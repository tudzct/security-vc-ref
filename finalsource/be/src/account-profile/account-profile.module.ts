import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Customer } from '../auth/entities/customer.entity';
import { AccountProfileController } from './account-profile.controller';
import { AccountProfileService } from './account-profile.service';

@Module({
  imports: [TypeOrmModule.forFeature([Customer]), AuthModule],
  controllers: [AccountProfileController],
  providers: [AccountProfileService],
})
export class AccountProfileModule {}
