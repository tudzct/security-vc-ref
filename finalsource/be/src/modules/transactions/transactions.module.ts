import { TransactionLookupsController } from './transaction-lookups.controller';
import { Category } from '../categories/category.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Account } from '../accounts/account.entity';
import { Transaction } from './transaction.entity';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Account, Transaction, Category])],
  controllers: [TransactionsController, TransactionLookupsController], providers: [TransactionsService, JwtAuthGuard],
})
export class TransactionsModule {}
