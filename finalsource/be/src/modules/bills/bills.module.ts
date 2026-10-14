import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Bill } from './bill.entity';
import { BillsController } from './bills.controller';
import { BillsService } from './bills.service';

@Module({ imports: [AuthModule, TypeOrmModule.forFeature([Bill])], controllers: [BillsController], providers: [BillsService, JwtAuthGuard] })
export class BillsModule {}
