import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Transaction } from '../transactions/transaction.entity';
import { Goal } from './goal.entity';
import { GoalsController } from './goals.controller';
import { GoalsService } from './goals.service';
import { Category } from '../categories/category.entity';

@Module({ imports: [AuthModule, TypeOrmModule.forFeature([Goal, Transaction, Category])], controllers: [GoalsController], providers: [GoalsService] })
export class GoalsModule {}
