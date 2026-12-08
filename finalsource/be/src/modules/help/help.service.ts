import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import type { Response } from 'express';
import { randomBytes, randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { RateLimitService, type RateLimitBucket } from '../auth/rate-limit.service';
import { SubmitSupportRequestDto } from './dto/submit-support-request.dto';
import { SupportRequestEntity, type SupportRequestStatus } from './entities/support-request.entity';

export interface HelpTopic { id: string; name: string }
export interface HelpLink { label: string; href: string }
export interface FaqItem {
  id: string;
  topic: string;
  question: string;
  paragraphs: string[];
  bullets: string[];
  links: HelpLink[];
}

const topics: HelpTopic[] = [
  { id: 'orders', name: 'Orders' },
  { id: 'account', name: 'Account' },
  { id: 'shopping', name: 'Shopping' },
  { id: 'delivery', name: 'Shipping and billing' },
  { id: 'payments', name: 'Payments' },
];

const items: FaqItem[] = [
  { id: 'getting-order-number', topic: 'orders', question: 'Where can I find my order number?', paragraphs: ['Your order number is displayed after checkout. Signed-in purchases also appear in account order history.'], bullets: ['Use the order details link in your confirmation screen.'], links: [{ label: 'Track an order', href: '/track-order' }] },
  { id: 'track-order-status', topic: 'orders', question: 'How can I track my order?', paragraphs: ['Open Track Order and enter the order details requested on the page. The result shows the latest available order status.'], bullets: [], links: [{ label: 'Track an order', href: '/track-order' }] },
  { id: 'reset-password', topic: 'account', question: 'How do I reset my password?', paragraphs: ['Use the password recovery page to request a reset link for your account email.'], bullets: ['The reset link is valid only for the recovery flow it was issued for.'], links: [{ label: 'Reset your password', href: '/forgot-password' }] },
  { id: 'update-account', topic: 'account', question: 'Where can I update my account details?', paragraphs: ['Signed-in customers can review supported profile details from Account Settings.'], bullets: [], links: [{ label: 'Open account settings', href: '/account/settings' }] },
  { id: 'shopping-cart', topic: 'shopping', question: 'How do I manage items in my shopping cart?', paragraphs: ['Open your shopping cart to review items, adjust quantities, or continue to checkout.'], bullets: [], links: [{ label: 'Open shopping cart', href: '/cart' }] },
  { id: 'wishlist-and-compare', topic: 'shopping', question: 'Where are my wishlist and compare items?', paragraphs: ['Wishlist saves products for later and Compare keeps selected product configurations together.'], bullets: [], links: [{ label: 'Open wishlist', href: '/wishlist' }, { label: 'Open compare', href: '/compare' }] },
  { id: 'shipping-billing', topic: 'delivery', question: 'What should I know about shipping and billing?', paragraphs: ['Shipping and billing details are shown during checkout for the order you are placing.'], bullets: ['Review the checkout summary before placing an order.'], links: [{ label: 'Go to checkout', href: '/checkout' }] },
  { id: 'payment-options', topic: 'payments', question: 'Which payment option can I use?', paragraphs: ['Available payment options are shown in the checkout flow when you place an order.'], bullets: [], links: [{ label: 'Review checkout', href: '/checkout' }] },
];

@Injectable()
export class HelpService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly rateLimiter: RateLimitService,
  ) {}

  getTopics(): { topics: HelpTopic[]; popularQuestions: Array<{ id: string; question: string }> } {
    const popularIds = ['getting-order-number', 'track-order-status', 'reset-password', 'shopping-cart', 'shipping-billing'];
    const byId = new Map(items.map((item) => [item.id, item]));
    return { topics, popularQuestions: popularIds.flatMap((id) => { const item = byId.get(id); return item ? [{ id: item.id, question: item.question }] : []; }) };
  }

  getFaqs(query: Record<string, unknown>): { items: FaqItem[] } {
    const keys = Object.keys(query);
    if (keys.some((key) => key !== 'q' && key !== 'topic') || new Set(keys).size !== keys.length) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    const qValue = query.q;
    const topicValue = query.topic;
    if (Array.isArray(qValue) || Array.isArray(topicValue) || (qValue !== undefined && typeof qValue !== 'string') || (topicValue !== undefined && typeof topicValue !== 'string')) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    const q = typeof qValue === 'string' ? qValue.trim() : '';
    const topic = typeof topicValue === 'string' ? topicValue : undefined;
    if (Array.from(q).length > 100 || (topic !== undefined && !topics.some((item) => item.id === topic))) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    const needle = q.toLocaleLowerCase();
    return { items: items.filter((item) => {
      if (topic && item.topic !== topic) return false;
      if (!needle) return true;
      return [item.question, ...item.paragraphs, ...item.bullets].some((text) => text.toLocaleLowerCase().includes(needle));
    }) };
  }

  async submitSupportRequest(
    input: SubmitSupportRequestDto,
    clientIp: string,
    response: Response,
  ): Promise<{ statusCode: number; message: string; data: Record<string, unknown> }> {
    const normalized = this.normalizeSupportRequest(input);
    const buckets: RateLimitBucket[] = [
      { scope: 'support_email', subject: normalized.email, limit: 3, windowMs: 60 * 60_000 },
      { scope: 'support_ip', subject: clientIp, limit: 10, windowMs: 60 * 60_000 },
    ];

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await this.dataSource.transaction(async (manager) => {
          const existingBeforeQuota = await manager.findOne(SupportRequestEntity, { where: { submissionId: normalized.submissionId } });
          if (existingBeforeQuota) return this.resolveExisting(existingBeforeQuota, normalized);

          const locked = await this.rateLimiter.lockBuckets(manager, buckets, new Date());
          const existingAfterQuota = await manager.createQueryBuilder(SupportRequestEntity, 'supportRequest')
            .setLock('pessimistic_write')
            .where('supportRequest.submissionId = :submissionId', { submissionId: normalized.submissionId })
            .getOne();
          if (existingAfterQuota) return this.resolveExisting(existingAfterQuota, normalized);

          if (locked.retryAfterSeconds !== null) {
            response.setHeader('Retry-After', String(locked.retryAfterSeconds));
            throw new HttpException({
              code: 'SUPPORT_RATE_LIMITED',
              message: 'Too many support requests. Please try again later.',
              retryAfterSeconds: locked.retryAfterSeconds,
            }, 429);
          }

          const receivedAt = locked.now;
          const requestEntity = manager.create(SupportRequestEntity, {
            id: randomUUID(),
            submissionId: normalized.submissionId,
            email: normalized.email,
            subject: normalized.subject,
            message: normalized.message,
            reference: this.generateReference(),
            status: 'RECEIVED',
            receivedAt,
            createdAt: receivedAt,
            updatedAt: receivedAt,
          });
          await manager.save(requestEntity);
          await this.rateLimiter.recordEvents(manager, locked.keyIds, receivedAt);
          return {
            statusCode: 201,
            message: 'Your support request has been recorded.',
            data: { request: this.receipt(requestEntity) },
          };
        });
      } catch (error: unknown) {
        if (error instanceof HttpException) throw error;
        if (this.isDuplicateEntry(error)) continue;
        throw new HttpException({
          code: 'SUPPORT_UNAVAILABLE',
          message: 'Support requests are temporarily unavailable. Please try again later.',
        }, 503);
      }
    }

    throw new HttpException({
      code: 'SUPPORT_UNAVAILABLE',
      message: 'Support requests are temporarily unavailable. Please try again later.',
    }, 503);
  }

  private normalizeSupportRequest(input: SubmitSupportRequestDto): {
    submissionId: string;
    email: string;
    subject: string;
    message: string | null;
  } {
    const messageProvided = Object.prototype.hasOwnProperty.call(input, 'message');
    const email = input.email.trim().toLowerCase();
    const subject = input.subject.trim();
    const message = input.message === null ? null : input.message?.trim() || null;
    const errors: Record<string, string[]> = {};
    if (!messageProvided) errors.message = ['Message is required.'];
    if (Array.from(email).length > 254) errors.email = ['Email address must be 254 characters or fewer.'];
    if (Array.from(subject).length < 3 || Array.from(subject).length > 150) errors.subject = ['Subject must be between 3 and 150 characters.'];
    if (message !== null && (Array.from(message).length < 1 || Array.from(message).length > 2000)) errors.message = ['Message must be 2000 characters or fewer.'];
    if (Object.keys(errors).length > 0) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors });
    }
    return { submissionId: input.submissionId, email, subject, message };
  }

  private resolveExisting(
    existing: SupportRequestEntity,
    normalized: { email: string; subject: string; message: string | null },
  ): { statusCode: number; message: string; data: Record<string, unknown> } {
    if (existing.email !== normalized.email || existing.subject !== normalized.subject || existing.message !== normalized.message) {
      throw new HttpException({
        code: 'SUBMISSION_CONFLICT',
        message: 'This submission identifier was already used for different content.',
      }, 409);
    }
    return {
      statusCode: 200,
      message: 'Your support request has been recorded.',
      data: { request: this.receipt(existing) },
    };
  }

  private receipt(entity: SupportRequestEntity): { reference: string; status: SupportRequestStatus; receivedAt: string } {
    return { reference: entity.reference, status: entity.status, receivedAt: entity.receivedAt.toISOString() };
  }

  private generateReference(): string {
    return `SUP-${randomBytes(12).toString('hex').toUpperCase()}`;
  }

  private isDuplicateEntry(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) return false;
    const candidate = error as { code?: unknown; errno?: unknown };
    return candidate.code === 'ER_DUP_ENTRY' || candidate.errno === 1062;
  }
}
