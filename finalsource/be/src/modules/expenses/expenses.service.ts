import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';

export interface ExpenseBreakdownItem {
  category: string;
  Total: number;
  changePercent: number | null;
  subCategories: { item_description: string; amount: number; date: string }[];
}
export interface ExpenseBreakdown { data: ExpenseBreakdownItem[] }
interface SpendingRow { categoryId: number; category: string; amount: string; description: string; date: string }
function units(amount: string): bigint {
  const [whole, fraction = ''] = amount.split('.');
  return BigInt(whole) * 10000n + BigInt(fraction.padEnd(4, '0')) * (whole.startsWith('-') ? -1n : 1n);
}
export interface ExpenseSummaryItem { month: string; totalExpense: number }
export interface ExpenseSummary { data: ExpenseSummaryItem[] }
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

@Injectable()
export class ExpensesService {
  constructor(@InjectRepository(Transaction) private readonly transactions: Repository<Transaction>) {}

  async breakdown(userId: number, month: string): Promise<ExpenseBreakdown> {
    const [year, selectedMonth] = month.split('-').map(Number);
    const previous = selectedMonth === 1 ? `${String(year - 1).padStart(4, '0')}-12` : `${year}-${String(selectedMonth - 1).padStart(2, '0')}`;
    const next = selectedMonth === 12 ? `${year + 1}-01` : `${year}-${String(selectedMonth + 1).padStart(2, '0')}`;
    const query = (start: string, end: string) => this.transactions.createQueryBuilder('transaction')
      .innerJoin('transaction.account', 'account')
      .innerJoin('transaction.category', 'category')
      .select('transaction.categoryId', 'categoryId').addSelect('category.name', 'category')
      .addSelect('transaction.amount', 'amount').addSelect('transaction.itemDescription', 'description')
      .addSelect("DATE_FORMAT(transaction.transactionDate, '%Y-%m-%d')", 'date')
      .where('account.userId = :userId', { userId }).andWhere('transaction.type = :type', { type: 'Expense' })
      .andWhere('transaction.transactionDate >= :start AND transaction.transactionDate < :end', { start: `${start}-01`, end: `${end}-01` })
      .orderBy('transaction.categoryId', 'ASC').addOrderBy('transaction.transactionDate', 'DESC').addOrderBy('transaction.id', 'DESC')
      .getRawMany<SpendingRow>();
    let currentRows: SpendingRow[], previousRows: SpendingRow[];
    try {
      [currentRows, previousRows] = await Promise.all([query(month, next), query(previous, month)]);
    } catch {
      throw new InternalServerErrorException('Cannot load data for Expense');
    }
    if (currentRows.length === 0) throw new NotFoundException('No input data for this month.');
    const previousTotals = new Map<number, bigint>();
    for (const row of previousRows) previousTotals.set(row.categoryId, (previousTotals.get(row.categoryId) ?? 0n) + units(row.amount));
    const groups = new Map<number, { item: ExpenseBreakdownItem; total: bigint }>();
    for (const row of currentRows) {
      const group = groups.get(row.categoryId) ?? { item: { category: row.category, Total: 0, changePercent: null, subCategories: [] }, total: 0n };
      group.total += units(row.amount);
      group.item.subCategories.push({ item_description: row.description, amount: Number(row.amount), date: row.date });
      groups.set(row.categoryId, group);
    }
    return { data: [...groups.entries()].map(([id, group]) => {
      const previousTotal = previousTotals.get(id) ?? 0n;
      group.item.Total = Number(group.total) / 10000;
      group.item.changePercent = previousTotal > 0n ? Number(group.total - previousTotal) / Number(previousTotal) * 100 : null;
      return group.item;
    }) };
  }

  async summary(userId: number): Promise<ExpenseSummary> {
    try {
      const rows = await this.transactions.createQueryBuilder('transaction')
        .innerJoin('transaction.account', 'account')
        .select('MONTH(transaction.transactionDate)', 'month')
        .addSelect('SUM(transaction.amount)', 'totalExpense')
        .where('account.userId = :userId', { userId })
        .andWhere('transaction.type = :type', { type: 'Expense' })
        .andWhere('YEAR(transaction.transactionDate) = YEAR(CURRENT_DATE())')
        .groupBy('MONTH(transaction.transactionDate)')
        .orderBy('MONTH(transaction.transactionDate)', 'ASC')
        .getRawMany<{ month: number | string; totalExpense: string }>();
      return { data: rows.map(row => ({ month: months[Number(row.month) - 1], totalExpense: Number(row.totalExpense) })) };
    } catch {
      throw new InternalServerErrorException('Cannot load data for Expense');
    }
  }
}
