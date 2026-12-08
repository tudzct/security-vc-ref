import { HttpException, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { DataSource, type EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderReviewEntity } from './entities/order-review.entity';
import { CreateOrderReviewDto } from './dto/create-order-review.dto';
import { OrderFulfillmentEntity } from '../checkout/entities/order-fulfillment.entity';

type OrderReviewView = { id: string; rating: number; feedback: string; createdAt: string };
type ReviewState = { canSubmit: boolean; reason: 'NOT_DELIVERED' | 'ALREADY_REVIEWED' | null; review: OrderReviewView | null };
type CreateReviewResult = { httpStatus: 200 | 201; message: string; review: OrderReviewView };

const ORDER_NOT_FOUND = 'This order is not available.';
const ORDER_NOT_DELIVERED = 'You can review this order after delivery.';
const REVIEW_ALREADY_EXISTS = 'This order already has a review.';
const REVIEW_UNAVAILABLE = 'Order reviews are temporarily unavailable. Please try again later.';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class OrderReviewService {
  constructor(private readonly dataSource: DataSource, private readonly authService: AuthService) {}

  async getReviewState(orderId: string, request: Request, response: Response): Promise<{ message: string; data: ReviewState }> {
    const customer = await this.authenticatedCustomer(request, response);
    this.assertOrderId(orderId);
    try {
      const order = await this.dataSource.getRepository(OrderEntity).findOne({
        where: { id: orderId, accountId: customer.id },
        relations: { fulfillment: true },
      });
      if (!order) throw new HttpException(ORDER_NOT_FOUND, 404);
      const fulfillment = await this.dataSource.getRepository(OrderFulfillmentEntity).findOne({ where: { orderId } });
      if (!fulfillment) throw this.reviewUnavailable();

      const review = await this.dataSource.getRepository(OrderReviewEntity).findOne({ where: { orderId } });
      if (review) {
        const view = this.toView(review);
        return { message: 'Order review retrieved.', data: { canSubmit: false, reason: 'ALREADY_REVIEWED', review: view } };
      }
      const canSubmit = fulfillment.fulfillmentStatus === 'DELIVERED';
      return {
        message: 'Order review retrieved.',
        data: { canSubmit, reason: canSubmit ? null : 'NOT_DELIVERED', review: null },
      };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.reviewUnavailable();
    }
  }

  async createReview(orderId: string, input: CreateOrderReviewDto, request: Request, response: Response): Promise<CreateReviewResult> {
    const customer = await this.authenticatedCustomer(request, response);
    this.assertOrderId(orderId);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const order = await this.findOrder(manager, orderId, customer.id, true);
        if (!order) throw new HttpException(ORDER_NOT_FOUND, 404);

        const reviewRepository = manager.getRepository(OrderReviewEntity);
        const existing = await reviewRepository.findOne({ where: { orderId } });
        if (existing) {
          const review = this.toView(existing);
          if (existing.rating === input.rating && existing.feedback === input.feedback) {
            return { httpStatus: 200, message: 'Review submitted.', review };
          }
          throw new HttpException(REVIEW_ALREADY_EXISTS, 409);
        }
        const fulfillment = await manager.getRepository(OrderFulfillmentEntity).findOne({
          where: { orderId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!fulfillment) throw this.reviewUnavailable();
        if (fulfillment.fulfillmentStatus !== 'DELIVERED') throw new HttpException(ORDER_NOT_DELIVERED, 409);

        const saved = await reviewRepository.save(reviewRepository.create({
          id: randomUUID(),
          orderId,
          rating: input.rating,
          feedback: input.feedback,
        }));
        return { httpStatus: 201, message: 'Review submitted.', review: this.toView(saved) };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.reviewUnavailable();
    }
  }

  private async findOrder(manager: EntityManager, orderId: string, customerId: string, lock: boolean): Promise<OrderEntity | null> {
    const query = manager.getRepository(OrderEntity).createQueryBuilder('order')
      .where('order.id = :orderId AND order.account_id = :customerId', { orderId, customerId });
    if (lock) query.setLock('pessimistic_write');
    return query.getOne();
  }

  private async authenticatedCustomer(request: Request, response: Response): Promise<Awaited<ReturnType<AuthService['getAuthenticatedCustomer']>>> {
    try {
      return await this.authService.getAuthenticatedCustomer(request, response);
    } catch (error: unknown) {
      if (error instanceof HttpException && error.getStatus() === 401) {
        throw new HttpException('You must sign in to continue.', 401);
      }
      throw this.reviewUnavailable();
    }
  }

  private assertOrderId(value: string): void {
    if (!UUID_PATTERN.test(value)) {
      throw new HttpException({ message: 'Please correct the highlighted fields.', errors: { orderId: ['orderId must be a UUID.'] } }, 400);
    }
  }

  private toView(review: OrderReviewEntity): OrderReviewView {
    if (!UUID_PATTERN.test(review.id) || !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5 ||
      typeof review.feedback !== 'string' || Array.from(review.feedback).length < 1 || Array.from(review.feedback).length > 2000 ||
      !(review.createdAt instanceof Date) || !Number.isFinite(review.createdAt.getTime())) {
      throw this.reviewUnavailable();
    }
    return { id: review.id, rating: review.rating, feedback: review.feedback, createdAt: review.createdAt.toISOString() };
  }

  private reviewUnavailable(): HttpException {
    return new HttpException(REVIEW_UNAVAILABLE, 503);
  }
}
