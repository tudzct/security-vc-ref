import { createHmac, randomUUID } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderFulfillmentEntity } from '../checkout/entities/order-fulfillment.entity';
import { AccountError } from './account-error';
import { CreateOrderReviewDto } from './dto/create-order-review.dto';
import { OrderReviewEntity } from './entities/order-review.entity';

export interface ReviewView { id: string; rating: number; feedback: string; createdAt: string }
interface SubmitResult { status: 200 | 201; body: { message: string; data: { review: ReviewView } } }

@Injectable()
export class OrderReviewService {
  private readonly sessionSecret: string;

  constructor(private readonly dataSource: DataSource, config: ConfigService) {
    this.sessionSecret = config.getOrThrow<string>('app.sessionHmacSecret');
  }

  async getState(credential: string | undefined, orderId: string) {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customerId = await this.authenticatedCustomerId(manager, credential);
        await this.ownedOrder(manager, orderId, customerId, false);
        const [review, fulfillment] = await Promise.all([
          manager.getRepository(OrderReviewEntity).findOne({ where: { orderId } }),
          manager.getRepository(OrderFulfillmentEntity).findOne({ where: { orderId } }),
        ]);
        if (review) return { message: 'Order review retrieved.', data: { canSubmit: false, reason: 'ALREADY_REVIEWED' as const, review: this.view(review) } };
        const delivered = fulfillment?.status === 'DELIVERED';
        return { message: 'Order review retrieved.', data: { canSubmit: delivered, reason: delivered ? null : 'NOT_DELIVERED' as const, review: null } };
      });
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  async submit(credential: string | undefined, orderId: string, input: CreateOrderReviewDto): Promise<SubmitResult> {
    const normalized = { rating: input.rating, feedback: input.feedback };
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customerId = await this.authenticatedCustomerId(manager, credential);
        await this.ownedOrder(manager, orderId, customerId, true);
        const existing = await manager.getRepository(OrderReviewEntity).findOne({ where: { orderId } });
        if (existing) return this.existingResult(existing, normalized);
        const fulfillment = await manager.getRepository(OrderFulfillmentEntity).findOne({ where: { orderId } });
        if (fulfillment?.status !== 'DELIVERED') {
          throw new AccountError(HttpStatus.CONFLICT, 'ORDER_NOT_DELIVERED', 'You can review this order after delivery.');
        }
        const entity = manager.getRepository(OrderReviewEntity).create({ id: randomUUID(), orderId, ...normalized });
        const saved = await manager.getRepository(OrderReviewEntity).save(entity);
        return { status: 201, body: { message: 'Review submitted.', data: { review: this.view(saved) } } };
      });
    } catch (error: unknown) {
      if (this.isUniqueOrderConflict(error)) {
        try {
          const winner = await this.dataSource.getRepository(OrderReviewEntity).findOne({ where: { orderId } });
          if (winner) return this.existingResult(winner, normalized);
        } catch {
          throw this.unavailable();
        }
      }
      throw this.mapFailure(error);
    }
  }

  private existingResult(review: OrderReviewEntity, input: { rating: number; feedback: string }): SubmitResult {
    if (review.rating !== input.rating || review.feedback !== input.feedback) {
      throw new AccountError(HttpStatus.CONFLICT, 'REVIEW_ALREADY_EXISTS', 'This order already has a review.');
    }
    return { status: 200, body: { message: 'Review submitted.', data: { review: this.view(review) } } };
  }

  private async authenticatedCustomerId(manager: EntityManager, credential: string | undefined): Promise<string> {
    if (!credential) throw this.unauthenticated();
    const session = await manager.getRepository(BrowserSessionEntity).createQueryBuilder('session')
      .innerJoinAndSelect('session.customer', 'customer')
      .where('session.tokenDigest = :digest', { digest: createHmac('sha256', this.sessionSecret).update(credential).digest() })
      .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
      .getOne();
    const customer: CustomerEntity | undefined = session?.customer;
    if (!session || !customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw this.unauthenticated();
    return session.customerId;
  }

  private async ownedOrder(manager: EntityManager, orderId: string, customerId: string, lock: boolean): Promise<void> {
    const query = manager.getRepository(OrderEntity).createQueryBuilder('order')
      .select('order.id')
      .where('order.id = :orderId', { orderId })
      .andWhere('order.customerId = :customerId', { customerId });
    if (lock) query.setLock('pessimistic_write');
    if (!await query.getOne()) throw new AccountError(HttpStatus.NOT_FOUND, 'ORDER_NOT_FOUND', 'This order is not available.');
  }

  private view(review: OrderReviewEntity): ReviewView {
    return { id: review.id, rating: review.rating, feedback: review.feedback, createdAt: review.createdAt.toISOString() };
  }

  private isUniqueOrderConflict(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driver = error.driverError as { code?: unknown; errno?: unknown };
    return driver.code === 'ER_DUP_ENTRY' || driver.errno === 1062;
  }

  private mapFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) return this.unavailable();
    return new AccountError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }

  private unauthenticated() { return new AccountError(HttpStatus.UNAUTHORIZED, 'UNAUTHENTICATED', 'You must sign in to continue.'); }
  private unavailable() { return new AccountError(HttpStatus.SERVICE_UNAVAILABLE, 'REVIEW_UNAVAILABLE', 'Order reviews are temporarily unavailable. Please try again later.'); }
}
