import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionEntity } from '../transactions/entities/transaction.entity';
import { ExpenseGoalDto, GoalsResponseDto, SavingGoalDto } from './dto/goals-response.dto';
import { GoalEntity } from './entities/goal.entity';

@Injectable()
export class GoalsService {
  private readonly logger = new Logger(GoalsService.name);
  constructor(
    @InjectRepository(GoalEntity) private readonly goals: Repository<GoalEntity>,
    @InjectRepository(TransactionEntity) private readonly transactions: Repository<TransactionEntity>,
  ) {}

  async list(userId: number): Promise<GoalsResponseDto> {
    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const periodMonth = monthStart.toISOString().slice(0, 10);
    try {
      const saving = await this.goals.createQueryBuilder('goal')
        .select(['goal.id', 'goal.goalType', 'goal.targetAmount', 'goal.startDate', 'goal.endDate'])
        .where('goal.userId = :userId', { userId }).andWhere('goal.goalType = :savingType', { savingType: 'Saving' })
        .andWhere('goal.startDate < :nextMonth', { nextMonth: periodDate(nextMonthStart) })
        .andWhere('goal.endDate >= :monthStart', { monthStart: periodMonth })
        .orderBy('goal.startDate', 'DESC').addOrderBy('goal.id', 'DESC').getOne();
      const expenseGoals = await this.goals.createQueryBuilder('goal')
        .innerJoin('goal.category', 'category', 'category.userId = :userId', { userId })
        .select(['goal.id', 'goal.targetAmount', 'category.name'])
        .where('goal.userId = :userId', { userId }).andWhere('goal.goalType = :expenseType', { expenseType: 'Expense' })
        .andWhere('goal.periodMonth = :periodMonth', { periodMonth })
        .orderBy('category.name', 'ASC').addOrderBy('goal.id', 'ASC').getMany();
      const totals = await this.transactions.createQueryBuilder('transaction').innerJoin('transaction.account', 'account')
        .select("COALESCE(SUM(CASE WHEN transaction.type = 'Revenue' THEN transaction.amount ELSE 0 END), 0)", 'income')
        .addSelect("COALESCE(SUM(CASE WHEN transaction.type = 'Expense' THEN transaction.amount ELSE 0 END), 0)", 'expense')
        .where('account.userId = :userId', { userId }).andWhere('transaction.status = :status', { status: 'Complete' })
        .andWhere('transaction.transactionDate >= :monthStart', { monthStart })
        .andWhere('transaction.transactionDate < :nextMonthStart', { nextMonthStart })
        .getRawOne<{ income: string; expense: string }>();
      const targetAchieved = this.money((totals ? Number(totals.income) - Number(totals.expense) : 0).toString(), true);
      this.logger.log('Goals list request completed');
      return { savingGoal: saving ? this.savingDto(saving, targetAchieved) : null, expenseGoals: expenseGoals.map((goal) => this.expenseDto(goal)) };
    } catch (error: unknown) {
      if (error instanceof InternalServerErrorException) throw error;
      this.logger.error('Goals list query failed');
      throw new InternalServerErrorException('500 Internal Server Error. Try again.');
    }
  }

  private savingDto(goal: GoalEntity, targetAchieved: number): SavingGoalDto {
    if (goal.goalType !== 'Saving' || !goal.startDate || !goal.endDate) throw new InternalServerErrorException('500 Internal Server Error. Try again.');
    return { goal_id: goal.id, goal_type: 'Saving', target_amount: this.money(goal.targetAmount), target_achieved: targetAchieved, start_date: goal.startDate, end_date: goal.endDate };
  }
  private expenseDto(goal: GoalEntity): ExpenseGoalDto {
    if (!goal.category?.name) throw new InternalServerErrorException('500 Internal Server Error. Try again.');
    return { goal_id: goal.id, category: goal.category.name, target_amount: this.money(goal.targetAmount) };
  }
  private money(value: string, allowNegative = false): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || (!allowNegative && parsed <= 0) || Math.abs(parsed) > Number.MAX_SAFE_INTEGER || !Number.isSafeInteger(parsed * 10_000)) throw new InternalServerErrorException('500 Internal Server Error. Try again.');
    return parsed;
  }
}

function periodDate(value: Date): string { return value.toISOString().slice(0, 10); }
