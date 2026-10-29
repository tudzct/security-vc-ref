import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, QueryFailedError } from 'typeorm';
import { AuthHttpException } from '../auth/auth-error';
import { SessionAuthService } from '../auth/session-auth.service';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderItemEntity } from '../checkout/entities/order-item.entity';
import { accountOrderError, AccountOrderHttpException } from './account-order-error';

const pageSize = 12;
type FulfillmentStatus = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';

interface HistoryRowRaw {
  id: string;
  orderNumber: string;
  orderStatus: string;
  fulfillmentStatus: string;
  placedAt: Date | string;
  currency: string;
  totalCents: string;
  itemCount: string;
}

export interface AccountOrderSummary {
  readonly id: string;
  readonly orderNumber: string;
  readonly orderStatus: 'PLACED';
  readonly fulfillmentStatus: FulfillmentStatus;
  readonly displayStatus: 'IN_PROGRESS' | 'COMPLETED';
  readonly placedAt: string;
  readonly currency: 'USD';
  readonly total: number;
  readonly itemCount: number;
}

@Injectable()
export class AccountOrderService {
  private readonly logger = new Logger(AccountOrderService.name);
  constructor(@InjectDataSource() private readonly db: DataSource, private readonly sessions: SessionAuthService) {}

  async list(sessionToken: string | null, page: number) {
    try {
      const accountId = await this.sessions.resolveCustomerId(sessionToken);
      return await this.db.transaction('REPEATABLE READ', async (manager) => {
        const orders = manager.getRepository(OrderEntity);
        const totalItems = await orders.count({ where: { accountId } });
        if (!Number.isSafeInteger(totalItems) || totalItems < 0) throw accountOrderError.unavailable();
        const totalPages = Math.ceil(totalItems / pageSize);
        const rows = await orders.createQueryBuilder('order')
          .innerJoin(OrderItemEntity, 'item', 'item.order_id = order.id')
          .select('order.id', 'id')
          .addSelect('order.orderNumber', 'orderNumber')
          .addSelect('order.status', 'orderStatus')
          .addSelect('order.fulfillmentStatus', 'fulfillmentStatus')
          .addSelect('order.placedAt', 'placedAt')
          .addSelect('order.currency', 'currency')
          .addSelect('order.totalCents', 'totalCents')
          .addSelect('SUM(item.quantity)', 'itemCount')
          .where('order.accountId = :accountId', { accountId })
          .groupBy('order.id')
          .orderBy('order.placedAt', 'DESC')
          .addOrderBy('order.id', 'DESC')
          .offset((page - 1) * pageSize)
          .limit(pageSize)
          .getRawMany<HistoryRowRaw>();
        return {
          items: rows.map((row) => this.toSummary(row)),
          page,
          pageSize,
          totalItems,
          totalPages,
          displayTimeZone: 'America/Los_Angeles' as const,
        };
      });
    } catch (error: unknown) {
      if (error instanceof AuthHttpException || error instanceof AccountOrderHttpException) throw error;
      if (error instanceof QueryFailedError) {
        this.logger.error({ event: 'order_history_service_failure', reason: 'database_query_failed' });
        throw accountOrderError.unavailable();
      }
      this.logger.error({ event: 'order_history_unexpected_failure', reason: 'unexpected_exception' });
      throw accountOrderError.internal();
    }
  }

  private toSummary(row: HistoryRowRaw): AccountOrderSummary {
    if (row.orderStatus !== 'PLACED' || row.currency !== 'USD' || !this.isFulfillmentStatus(row.fulfillmentStatus)) throw accountOrderError.unavailable();
    const total = Number(row.totalCents);
    const itemCount = Number(row.itemCount);
    if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(itemCount) || itemCount < 1) throw accountOrderError.unavailable();
    const placedAt = row.placedAt instanceof Date ? row.placedAt : new Date(row.placedAt);
    if (!Number.isFinite(placedAt.getTime())) throw accountOrderError.unavailable();
    return {
      id: row.id,
      orderNumber: row.orderNumber,
      orderStatus: 'PLACED',
      fulfillmentStatus: row.fulfillmentStatus,
      displayStatus: this.displayStatus(row.fulfillmentStatus),
      placedAt: placedAt.toISOString(),
      currency: 'USD',
      total,
      itemCount,
    };
  }

  private isFulfillmentStatus(value: string): value is FulfillmentStatus {
    return value === 'ORDER_PLACED' || value === 'PACKAGING' || value === 'ON_THE_ROAD' || value === 'DELIVERED';
  }

  private displayStatus(value: FulfillmentStatus): 'IN_PROGRESS' | 'COMPLETED' {
    switch (value) {
      case 'ORDER_PLACED':
      case 'PACKAGING':
      case 'ON_THE_ROAD': return 'IN_PROGRESS';
      case 'DELIVERED': return 'COMPLETED';
      default: throw accountOrderError.unavailable();
    }
  }
}
