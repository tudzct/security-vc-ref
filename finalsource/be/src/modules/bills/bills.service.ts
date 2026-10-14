import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Bill } from './bill.entity';

export interface UpcomingBill {
  billId: number;
  userId: number;
  itemDescription: string;
  logoUrl: string;
  dueDate: string;
  lastChargeDate: string;
  Amount: number;
}

@Injectable()
export class BillsService {
  constructor(@InjectRepository(Bill) private readonly bills: Repository<Bill>) {}

  async upcoming(userId: number): Promise<UpcomingBill[]> {
    const today = new Date();
    const end = new Date(today);
    end.setUTCDate(end.getUTCDate() + 30);
    try {
      const bills = await this.bills.find({
        select: { id: true, userId: true, itemDescription: true, logoUrl: true, dueDate: true, lastChargeDate: true, amount: true },
        where: { userId, dueDate: Between(today.toISOString().slice(0, 10), end.toISOString().slice(0, 10)) },
        order: { dueDate: 'ASC' },
      });
      return bills.map(bill => ({
        billId: bill.id, userId: bill.userId, itemDescription: bill.itemDescription, logoUrl: bill.logoUrl,
        dueDate: bill.dueDate, lastChargeDate: bill.lastChargeDate, Amount: Number(bill.amount),
      }));
    } catch {
      throw new InternalServerErrorException('Failed to fetch bills');
    }
  }
}
