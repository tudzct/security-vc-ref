import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Transaction } from '../transactions/transaction.entity';
import { ExpensesController } from './expenses.controller';
import { ExpensesService } from './expenses.service';

@Module({ imports: [AuthModule, TypeOrmModule.forFeature([Transaction])], controllers: [ExpensesController], providers: [ExpensesService, JwtAuthGuard] })
export class ExpensesModule {}
