import { Injectable } from '@nestjs/common';
import { DataSource, In, QueryFailedError } from 'typeorm';
import { AuthError } from '../auth/auth-error';
import { AuthService } from '../auth/auth.service';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { CheckoutOrderItem } from './entities/checkout-order-item.entity';
import { OrderFulfillment } from './entities/order-fulfillment.entity';
import { CheckoutApiError } from './checkout-api-error';

const HISTORY_UNAVAILABLE = 'Order history is temporarily unavailable. Please try again later.';
const INTERNAL_ERROR = 'Unable to complete your request. Please try again later.';
const DISPLAY_TIME_ZONE = 'America/Los_Angeles';

@Injectable()
export class AccountOrdersService {
  constructor(private readonly auth: AuthService, private readonly dataSource: DataSource) {}

  async list(sessionToken: string | null, page: number, pageSize: number): Promise<Record<string, unknown>> {
    const customerId = await this.requireCustomerId(sessionToken);
    try {
      return await this.dataSource.transaction('REPEATABLE READ', async (manager) => {
        const orderRepository = manager.getRepository(CheckoutOrder);
        const totalItems = await orderRepository.count({ where: { customerId } });
        const items = await orderRepository.find({
          select: { id: true, customerId: true, orderNumber: true, status: true, currency: true, totalAmount: true, placedAt: true },
          where: { customerId },
          order: { placedAt: 'DESC', id: 'DESC' },
          skip: (page - 1) * pageSize,
          take: pageSize,
        });
        const ids = items.map((order) => order.id);
        const [fulfillments, lines] = ids.length === 0 ? [[], []] : await Promise.all([
          manager.getRepository(OrderFulfillment).find({ select: { orderId: true, fulfillmentStatus: true }, where: { orderId: In(ids) } }),
          manager.getRepository(CheckoutOrderItem).find({ select: { orderId: true, quantity: true }, where: { orderId: In(ids) } }),
        ]);
        const fulfillmentByOrder = new Map(fulfillments.map((record) => [record.orderId, record.fulfillmentStatus]));
        const quantityByOrder = new Map<string, number>();
        for (const line of lines) quantityByOrder.set(line.orderId, (quantityByOrder.get(line.orderId) ?? 0) + line.quantity);
        const responseItems = items.map((order) => {
          const fulfillmentStatus = fulfillmentByOrder.get(order.id);
          const itemCount = quantityByOrder.get(order.id);
          const placedAt = order.placedAt instanceof Date ? order.placedAt : new Date(order.placedAt);
          const total = Number(order.totalAmount) * 100;
          if (order.status !== 'PLACED' || order.currency !== 'USD' || !Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(itemCount) || !itemCount || itemCount < 1 || Number.isNaN(placedAt.getTime()) || !fulfillmentStatus) {
            throw new CheckoutApiError(503, 'ORDER_HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
          }
          if (!['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'].includes(fulfillmentStatus)) {
            throw new CheckoutApiError(503, 'ORDER_HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
          }
          return {
            id: order.id,
            orderNumber: order.orderNumber,
            orderStatus: 'PLACED',
            fulfillmentStatus,
            displayStatus: fulfillmentStatus === 'DELIVERED' ? 'COMPLETED' : 'IN_PROGRESS',
            placedAt: placedAt.toISOString(),
            currency: order.currency,
            total,
            itemCount,
          };
        });
        return { items: responseItems, page, pageSize, totalItems, totalPages: Math.ceil(totalItems / pageSize), displayTimeZone: DISPLAY_TIME_ZONE };
      });
    } catch (error) {
      if (error instanceof CheckoutApiError) throw error;
      if (error instanceof QueryFailedError) throw new CheckoutApiError(503, 'ORDER_HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
      throw new CheckoutApiError(500, 'INTERNAL_ERROR', INTERNAL_ERROR);
    }
  }

  private async requireCustomerId(token: string | null): Promise<string> {
    try {
      const session = await this.auth.readSession(token);
      const user = session.data.user;
      if (typeof user !== 'object' || user === null || !('id' in user) || typeof user.id !== 'string') {
        throw new CheckoutApiError(503, 'ORDER_HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
      }
      return user.id;
    } catch (error) {
      if (error instanceof CheckoutApiError) throw error;
      if (error instanceof AuthError && error.getStatus() === 401) throw new CheckoutApiError(401, 'UNAUTHENTICATED', 'You must sign in to continue.');
      throw new CheckoutApiError(503, 'ORDER_HISTORY_UNAVAILABLE', HISTORY_UNAVAILABLE);
    }
  }
}
