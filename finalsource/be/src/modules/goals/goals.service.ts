import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';
import { Goal } from './goal.entity';
import { Category } from '../categories/category.entity';
import { CreateGoalDto } from './dto/create-goal.dto';

export interface GoalsOverview {
  savingGoal: { goal_id: number; goal_type: 'Saving'; target_amount: number; target_achieved: number; start_date: string; end_date: string } | null;
  expenseGoals: { goal_id: number; category: string; target_amount: number }[];
}
function decimalUnits(amount: string): bigint {
  const negative = amount.startsWith('-');
  const [whole, fraction = ''] = (negative ? amount.slice(1) : amount).split('.');
  return (BigInt(whole) * 10000n + BigInt(fraction.padEnd(4, '0'))) * (negative ? -1n : 1n);
}

@Injectable()
export class GoalsService {
  constructor(
    @InjectRepository(Goal) private readonly goals: Repository<Goal>,
    @InjectRepository(Transaction) private readonly transactions: Repository<Transaction>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
  ) {}

  async create(userId: number, dto: CreateGoalDto): Promise<{ goal_id: number }> {
    const validDate = (value: string) => {
      const parsed = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value && value >= '1000-01-01';
    };
    if (!validDate(dto.start_date)) throw new BadRequestException('Please select a valid start date.');
    if (!validDate(dto.end_date)) throw new BadRequestException('Please select a valid end date.');
    if (dto.end_date <= dto.start_date) throw new BadRequestException('End date must be after start date.');
    const amount = String(dto.target_amount);
    if (!(dto.target_amount > 0) || !/^\d{1,15}(\.\d{1,4})?$/.test(amount)) {
      throw new BadRequestException('Target amount must be greater than 0 and fit 15 whole digits and four decimal places.');
    }
    if (dto.goal_type === 'Expense' && dto.category_id == null) throw new BadRequestException('Please select an expense category.');
    try {
      if (dto.goal_type === 'Expense' && !await this.categories.existsBy({ id: dto.category_id ?? 0, userId })) {
        throw new BadRequestException('Please select a valid expense category.');
      }
      const goal = this.goals.create({ userId, goalType: dto.goal_type, categoryId: dto.goal_type === 'Expense' ? dto.category_id : null,
        targetAmount: amount, startDate: dto.start_date, endDate: dto.end_date });
      const saved = await this.goals.save(goal);
      return { goal_id: saved.id };
    } catch (failure: unknown) {
      if (failure instanceof BadRequestException) throw failure;
      throw new InternalServerErrorException('Cannot add Goals right now. Try again.');
    }
  }

  async overview(userId: number): Promise<GoalsOverview> {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString().slice(0, 10);
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
    try {
      const periodGoals = await this.goals.createQueryBuilder('goal')
        .leftJoinAndSelect('goal.category', 'category', 'category.userId = :userId', { userId })
        .where('goal.userId = :userId', { userId })
        .andWhere('goal.startDate < :end AND goal.endDate >= :start', { start, end })
        .orderBy('goal.startDate', 'DESC').addOrderBy('goal.id', 'DESC').getMany();
      const saving = periodGoals.find(goal => goal.goalType === 'Saving');
      let achieved = 0n;
      if (saving) {
        const totals = await this.transactions.createQueryBuilder('transaction')
          .innerJoin('transaction.account', 'account')
          .select('transaction.type', 'type').addSelect('SUM(transaction.amount)', 'amount')
          .where('account.userId = :userId', { userId })
          .andWhere('transaction.transactionDate >= :start AND transaction.transactionDate < :end', { start: `${start} 00:00:00`, end: `${end} 00:00:00` })
          .groupBy('transaction.type').getRawMany<{ type: 'Revenue' | 'Expense'; amount: string }>();
        for (const total of totals) achieved += decimalUnits(total.amount) * (total.type === 'Revenue' ? 1n : -1n);
      }
      return {
        savingGoal: saving ? { goal_id: saving.id, goal_type: 'Saving', target_amount: Number(saving.targetAmount), target_achieved: Number(achieved) / 10000, start_date: saving.startDate, end_date: saving.endDate } : null,
        expenseGoals: periodGoals.filter(goal => goal.goalType === 'Expense' && goal.category !== null)
          .sort((a, b) => a.id - b.id)
          .map(goal => ({ goal_id: goal.id, category: goal.category?.name ?? '', target_amount: Number(goal.targetAmount) })),
      };
    } catch {
      throw new InternalServerErrorException('500 Internal Server Error. Try again.');
    }
  }
}
