import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Account } from './account.entity';
import { AccountsController } from './accounts.controller';
import { AccountsService } from './accounts.service';
@Module({ imports: [AuthModule, TypeOrmModule.forFeature([Account])], controllers: [AccountsController], providers: [AccountsService, JwtAuthGuard] })
export class AccountsModule {}
