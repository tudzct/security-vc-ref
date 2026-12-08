import { HttpException, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { OrderEntity } from '../checkout/entities/order.entity';
import type { FulfillmentStage } from '../checkout/entities/order-fulfillment.entity';

const PAGE_SIZE = 12;
const TIME_ZONE = 'America/Los_Angeles';
const SUPPORTED_STAGES: readonly FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];

export interface OrderHistoryPage {
  items: Array<Record<string, string | number>>;
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  displayTimeZone: string;
}

@Injectable()
export class OrderHistoryService {
  constructor(private readonly dataSource: DataSource, private readonly authService: AuthService) {}

  async getPage(request: Request, response: Response, page: number): Promise<OrderHistoryPage> {
    const customer = await this.authService.getAuthenticatedCustomer(request, response);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const [orders, totalItems] = await manager.getRepository(OrderEntity).findAndCount({
          where: { accountId: customer.id },
          relations: { items: true, fulfillment: true },
          order: { placedAt: 'DESC', id: 'DESC' },
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
        });
        return { items: orders.map((order) => this.toItem(order)), page, pageSize: PAGE_SIZE, totalItems, totalPages: Math.ceil(totalItems / PAGE_SIZE), displayTimeZone: TIME_ZONE };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw new HttpException({ code: 'ORDER_HISTORY_UNAVAILABLE', message: 'Order history is temporarily unavailable. Please try again later.' }, 503);
    }
  }

  private toItem(order: OrderEntity): Record<string, string | number> {
    const fulfillment = order.fulfillment;
    const itemCount = Array.isArray(order.items) ? order.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
    const total = Number(order.totalCents);
    if (order.status !== 'PLACED' || order.currency !== 'USD' || !(order.placedAt instanceof Date) || !Number.isFinite(order.placedAt.getTime()) ||
      !fulfillment || !SUPPORTED_STAGES.includes(fulfillment.fulfillmentStatus) || !Number.isSafeInteger(total) || total < 0 ||
      !Number.isSafeInteger(itemCount) || itemCount <= 0) {
      throw new HttpException({ code: 'ORDER_HISTORY_UNAVAILABLE', message: 'Order history is temporarily unavailable. Please try again later.' }, 503);
    }
    const displayStatus = fulfillment.fulfillmentStatus === 'DELIVERED' ? 'COMPLETED' : 'IN_PROGRESS';
    return { id: order.id, orderNumber: order.orderNumber, orderStatus: order.status, fulfillmentStatus: fulfillment.fulfillmentStatus, displayStatus, placedAt: order.placedAt.toISOString(), currency: order.currency, total, itemCount };
  }
}
