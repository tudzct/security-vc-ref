import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListTransactionsQueryDto } from './dto/list-transactions-query.dto';
import { TransactionListItemDto, TransactionListResponseDto } from './dto/transaction-list-response.dto';
import { TransactionEntity, type TransactionType } from './entities/transaction.entity';

const transactionTypes: readonly TransactionType[] = ['Revenue', 'Expense'];

function isTransactionType(value: string): value is TransactionType {
  return transactionTypes.includes(value as TransactionType);
}

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(@InjectRepository(TransactionEntity) private readonly transactions: Repository<TransactionEntity>) {}

  async list(userId: number, query: ListTransactionsQueryDto): Promise<TransactionListResponseDto> {
    if (query.type !== 'All' && !isTransactionType(query.type)) {
      throw new BadRequestException('Invalid type parameter');
    }

    const builder = this.transactions
      .createQueryBuilder('transaction')
      .innerJoin('transaction.account', 'account')
      .select([
        'transaction.id',
        'transaction.accountId',
        'transaction.transactionDate',
        'transaction.type',
        'transaction.itemDescription',
        'transaction.shopName',
        'transaction.amount',
        'transaction.paymentMethod',
        'transaction.status',
        'transaction.receiptId',
        'transaction.createdAt',
      ])
      .where('account.userId = :userId', { userId })
      .andWhere('transaction.status = :status', { status: 'Complete' })
      .orderBy('transaction.transactionDate', 'DESC')
      .addOrderBy('transaction.id', 'DESC')
      .skip(query.offset)
      .take(query.limit);

    if (query.type !== 'All') {
      builder.andWhere('transaction.type = :type', { type: query.type });
    }

    const [entities, total] = await builder.getManyAndCount();
    const data = entities.map((transaction) => this.toResponseItem(transaction));
    this.logger.log('Transaction list request completed');
    return { data, total, hasMore: query.offset + data.length < total };
  }

  private toResponseItem(transaction: TransactionEntity): TransactionListItemDto {
    const amount = Number(transaction.amount);
    if (!Number.isFinite(amount)) {
      throw new InternalServerErrorException('Internal server error');
    }
    return {
      transactionId: transaction.id,
      accountId: transaction.accountId,
      transactionDate: transaction.transactionDate.toISOString(),
      type: transaction.type,
      itemDescription: transaction.itemDescription,
      shopName: transaction.shopName,
      amount,
      paymentMethod: transaction.paymentMethod,
      status: transaction.status,
      receiptId: transaction.receiptId,
      createdAt: transaction.createdAt.toISOString(),
    };
  }
}
