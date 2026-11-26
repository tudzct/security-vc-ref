import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { randomBytes, randomUUID } from 'node:crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { RateLimitService } from '../auth/rate-limit.service';
import { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { SupportRequestEntity } from './entities/support-request.entity';
import { HelpError } from './help-error';

export interface SupportRequestResult {
  created: boolean;
  request: {
    reference: string;
    status: 'RECEIVED';
    receivedAt: string;
  };
}

@Injectable()
export class SupportRequestService {
  constructor(
    @InjectRepository(SupportRequestEntity) private readonly requests: Repository<SupportRequestEntity>,
    private readonly dataSource: DataSource,
    private readonly rateLimits: RateLimitService,
  ) {}

  async submit(input: CreateSupportRequestDto, clientIp: string): Promise<SupportRequestResult> {
    const existing = await this.requests.findOneBy({ submissionId: input.submissionId });
    if (existing) return this.replay(existing, input);

    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const repository = manager.getRepository(SupportRequestEntity);
        const stored = await repository.findOneBy({ submissionId: input.submissionId });
        if (stored) return this.replay(stored, input);

        await this.rateLimits.admitWithinTransaction(manager, [
          { scopeType: 'email', key: input.email, endpointGroup: 'support-requests', limit: 3, windowSeconds: 3600 },
          { scopeType: 'ip', key: clientIp, endpointGroup: 'support-requests', limit: 10, windowSeconds: 3600 },
        ], 'Too many support requests. Please try again later.', 'SUPPORT_RATE_LIMITED');

        const receivedAt = new Date();
        const entity = repository.create({
          id: randomUUID(),
          submissionId: input.submissionId,
          reference: this.createReference(),
          email: input.email,
          subject: input.subject,
          message: input.message,
          status: 'RECEIVED',
          receivedAt,
        });
        const saved = await repository.save(entity);
        return this.result(saved, true);
      });
    } catch (error: unknown) {
      if (error instanceof HttpException && error.getStatus() === HttpStatus.TOO_MANY_REQUESTS) throw error;
      if (this.isDuplicateEntry(error)) {
        const stored = await this.requests.findOneBy({ submissionId: input.submissionId });
        if (stored) return this.replay(stored, input);
      }
      throw new HelpError(HttpStatus.SERVICE_UNAVAILABLE, 'SUPPORT_UNAVAILABLE', 'Support requests are temporarily unavailable. Please try again later.');
    }
  }

  private replay(entity: SupportRequestEntity, input: CreateSupportRequestDto): SupportRequestResult {
    if (entity.email !== input.email || entity.subject !== input.subject || entity.message !== input.message) {
      throw new HelpError(HttpStatus.CONFLICT, 'SUBMISSION_CONFLICT', 'This submission identifier was already used for different content.');
    }
    return this.result(entity, false);
  }

  private result(entity: SupportRequestEntity, created: boolean): SupportRequestResult {
    return {
      created,
      request: {
        reference: entity.reference,
        status: 'RECEIVED',
        receivedAt: entity.receivedAt.toISOString(),
      },
    };
  }

  private createReference(): string {
    return `SUP-${randomBytes(8).toString('hex').toUpperCase()}`;
  }

  private isDuplicateEntry(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ER_DUP_ENTRY';
  }
}
