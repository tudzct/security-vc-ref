import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Category } from '../categories/category.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { Account } from '../accounts/account.entity';
import { Transaction } from './transaction.entity';
import { TransactionQueryDto } from './dto/transaction-query.dto';

export interface TransactionResult {
  transactionId: number; accountId: number; transactionDate: string;
  type: 'Revenue' | 'Expense'; itemDescription: string; shopName: string;
  amount: number; paymentMethod: string; status: string; receiptId: number | null; createdAt: string;
}
export interface TransactionList { data: TransactionResult[]; total: number; hasMore: boolean }

@Injectable()
export class TransactionsService {
  constructor(@InjectRepository(Transaction) private readonly transactions: Repository<Transaction>, private readonly dataSource: DataSource) {}

  async create(userId: number, input: CreateTransactionDto): Promise<TransactionResult & { category_id: number }> {
    const invalid = (): never => { throw new BadRequestException('Invalid or missing transaction data'); };
    const date = input.transactionDate ?? input['transaction Date'];
    if (!date || (input.transactionDate && input['transaction Date'] && input.transactionDate !== input['transaction Date'])) invalid();
    const transactionDate = new Date(date ?? '');
    if (!Number.isFinite(transactionDate.getTime())) invalid();
    const amount = String(input.amount);
    if (!/^\d{1,15}(?:\.\d{1,4})?$/.test(amount) || input.amount <= 0) invalid();
    if (input.shopName === null || input.paymentMethod === null || input.status === null) invalid();
    return this.dataSource.transaction(async (manager) => {
      const account = await manager.findOne(Account, { where: { id: input.accountId, userId }, lock: { mode: 'pessimistic_write' } });
      const category = await manager.findOneBy(Category, { id: input.category_id, userId });
      if (!account || !category) return invalid();
      const update = manager.createQueryBuilder().update(Account)
        .set({ balance: () => input.type === 'Revenue' ? 'balance + :amount' : 'balance - :amount' })
        .where('id = :id AND user_id = :userId', { id: account.id, userId })
        .setParameter('amount', amount);
      if (input.type === 'Expense') update.andWhere('balance >= :amount');
      else update.andWhere('balance <= CAST(999999999999999.9999 AS DECIMAL(19,4)) - :amount');
      if ((await update.execute()).affected !== 1) return invalid();
      const row = await manager.save(Transaction, manager.create(Transaction, {
        accountId: account.id, categoryId: category.id, transactionDate,
        type: input.type, itemDescription: input.itemDescription, amount,
        shopName: input.shopName ?? '', paymentMethod: input.paymentMethod ?? '',
        status: input.status ?? 'Complete', receiptId: null,
      }));
      return { transactionId: row.id, accountId: row.accountId, transactionDate: row.transactionDate.toISOString(),
        type: row.type, itemDescription: row.itemDescription, shopName: row.shopName, amount: Number(row.amount),
        paymentMethod: row.paymentMethod, status: row.status, receiptId: row.receiptId,
        createdAt: row.createdAt.toISOString(), category_id: category.id };
    });
  }

  async list(userId: number, query: TransactionQueryDto): Promise<TransactionList> {
    if (!['All', 'Revenue', 'Expense'].includes(query.type)) throw new BadRequestException('Invalid type parameter');
    const builder = this.transactions.createQueryBuilder('transaction')
      .innerJoin(Account, 'account', 'account.id = transaction.accountId')
      .where('account.userId = :userId', { userId })
      .andWhere('transaction.status = :status', { status: 'Complete' });
    if (query.type !== 'All') builder.andWhere('transaction.type = :type', { type: query.type });
    const [rows, total] = await builder.orderBy('transaction.transactionDate', 'DESC')
      .addOrderBy('transaction.id', 'DESC').skip(query.offset).take(query.limit).getManyAndCount();
    const data = rows.map((row): TransactionResult => ({
      transactionId: row.id, accountId: row.accountId, transactionDate: row.transactionDate.toISOString(),
      type: row.type, itemDescription: row.itemDescription, shopName: row.shopName,
      amount: Number(row.amount), paymentMethod: row.paymentMethod, status: row.status,
      receiptId: row.receiptId, createdAt: row.createdAt.toISOString(),
    }));
    return { data, total, hasMore: query.offset + data.length < total };
  }
}
