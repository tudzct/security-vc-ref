import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { AuthHttpException } from '../auth/auth-error';
import { SessionAuthService } from '../auth/session-auth.service';
import { OrderEntity } from '../checkout/entities/order.entity';
import { CreateOrderReviewDto } from './dto/create-order-review.dto';
import { OrderReviewEntity } from './entities/order-review.entity';
import { orderReviewError, OrderReviewHttpException } from './order-review-error';

type Reason = 'NOT_DELIVERED' | 'ALREADY_REVIEWED' | null;
export interface ReviewPayload { readonly id: string; readonly rating: number; readonly feedback: string; readonly createdAt: string }
export interface ReviewStatePayload { readonly canSubmit: boolean; readonly reason: Reason; readonly review: ReviewPayload | null }

@Injectable()
export class OrderReviewService {
  private readonly logger = new Logger(OrderReviewService.name);
  constructor(@InjectDataSource() private readonly db: DataSource, private readonly sessions: SessionAuthService) {}

  async getState(orderId: string, sessionToken: string | null): Promise<ReviewStatePayload> {
    try {
      const accountId = await this.resolveAccount(sessionToken);
      const state = await this.db.transaction('REPEATABLE READ', async (manager) => {
        const order = await this.authorizedOrder(manager, orderId, accountId);
        if (!order) throw orderReviewError.notFound();
        const saved = await manager.getRepository(OrderReviewEntity).findOne({ where: { orderId } });
        if (saved) return { canSubmit: false, reason: 'ALREADY_REVIEWED' as const, review: this.project(saved) };
        if (order.fulfillmentStatus !== 'DELIVERED') return { canSubmit: false, reason: 'NOT_DELIVERED' as const, review: null };
        return { canSubmit: true, reason: null, review: null };
      });
      this.logger.log({ event: 'order_review_state_read', outcome: state.review ? 'existing' : state.reason ?? 'eligible' });
      return state;
    } catch (error: unknown) {
      throw this.mapError(error, 'order_review_state_failed');
    }
  }

  async create(orderId: string, sessionToken: string | null, dto: CreateOrderReviewDto): Promise<{ readonly repeated: boolean; readonly review: ReviewPayload }> {
    try {
      const accountId = await this.resolveAccount(sessionToken);
      const result = await this.db.transaction('READ COMMITTED', async (manager) => {
        const order = await this.authorizedOrder(manager, orderId, accountId, true);
        if (!order) throw orderReviewError.notFound();
        const reviews = manager.getRepository(OrderReviewEntity);
        const saved = await reviews.findOne({ where: { orderId } });
        if (saved) {
          if (saved.rating !== dto.rating || saved.feedback !== dto.feedback) throw orderReviewError.alreadyExists();
          return { repeated: true, review: this.project(saved) };
        }
        if (order.fulfillmentStatus !== 'DELIVERED') throw orderReviewError.notDelivered();
        const created = await reviews.save(reviews.create({ id: randomUUID(), orderId, rating: dto.rating, feedback: dto.feedback }));
        return { repeated: false, review: this.project(created) };
      });
      this.logger.log({ event: 'order_review_write', outcome: result.repeated ? 'identical_repeat' : 'created' });
      return result;
    } catch (error: unknown) {
      throw this.mapError(error, 'order_review_write_failed');
    }
  }

  private authorizedOrder(manager: EntityManager, orderId: string, accountId: string, lock = false): Promise<OrderEntity | null> {
    const query = manager.getRepository(OrderEntity).createQueryBuilder('order')
      .where('order.id = :orderId', { orderId })
      .andWhere('order.accountId = :accountId', { accountId });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private async resolveAccount(sessionToken: string | null): Promise<string> {
    try {
      return await this.sessions.resolveCustomerId(sessionToken);
    } catch (error: unknown) {
      if (error instanceof AuthHttpException && error.getStatus() === 401) throw orderReviewError.unauthenticated();
      if (error instanceof AuthHttpException) throw orderReviewError.unavailable();
      throw error;
    }
  }

  private project(review: OrderReviewEntity): ReviewPayload {
    if (!Number.isSafeInteger(review.rating) || review.rating < 1 || review.rating > 5 || review.feedback.length === 0 || Array.from(review.feedback).length > 2000 || review.feedback !== review.feedback.trim()) throw orderReviewError.unavailable();
    const createdAt = review.createdAt instanceof Date ? review.createdAt : new Date(review.createdAt);
    if (!Number.isFinite(createdAt.getTime())) throw orderReviewError.unavailable();
    return { id: review.id, rating: review.rating, feedback: review.feedback, createdAt: createdAt.toISOString() };
  }

  private mapError(error: unknown, event: string): Error {
    if (error instanceof OrderReviewHttpException) {
      if (error.getStatus() >= 400 && error.getStatus() < 500) this.logger.warn({ event, outcome: 'rejected', status: error.getStatus() });
      return error;
    }
    if (error instanceof QueryFailedError) {
      this.logger.error({ event, outcome: 'database_unavailable' });
      return orderReviewError.unavailable();
    }
    this.logger.error({ event, outcome: 'unexpected_exception' });
    return orderReviewError.internal();
  }
}
