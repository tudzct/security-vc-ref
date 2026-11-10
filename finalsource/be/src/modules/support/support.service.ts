import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUID } from 'node:crypto';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { SupportRequestRateLimitSubjectEntity, type SupportRateLimitScope } from './entities/support-request-rate-limit-subject.entity';
import { SupportRequestEntity } from './entities/support-request.entity';
import { supportError, SupportHttpException } from './support-error';

export interface SupportReceipt {
  readonly reference: string;
  readonly status: 'RECEIVED';
  readonly receivedAt: string;
}

export interface SupportResult {
  readonly created: boolean;
  readonly message: 'Your support request has been recorded.';
  readonly data: { readonly request: SupportReceipt };
}

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);
  private readonly hashSecret: string;
  private readonly emailLimit: number;
  private readonly ipLimit: number;
  private readonly windowSeconds: number;

  constructor(
    private readonly dataSource: DataSource,
    config: ConfigService,
  ) {
    this.hashSecret = config.getOrThrow<string>('app.supportRateLimitHashSecret');
    this.emailLimit = config.getOrThrow<number>('app.supportEmailMaxRequests');
    this.ipLimit = config.getOrThrow<number>('app.supportIpMaxRequests');
    this.windowSeconds = config.getOrThrow<number>('app.supportRateLimitWindowSeconds');
  }

  async submit(dto: CreateSupportRequestDto, clientIp: string): Promise<SupportResult> {
    const normalizedIp = this.normalizeClientIp(clientIp);
    const existing = await this.findBySubmissionId(this.dataSource.manager, dto.submissionId);
    if (existing) return this.reconcile(existing, dto);

    const emailHash = this.hashSubject('EMAIL', dto.email);
    const ipHash = this.hashSubject('CLIENT_IP', normalizedIp);
    try {
      const result = await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        await this.lockRateLimitSubjects(manager, emailHash, ipHash);
        const winner = await this.findBySubmissionId(manager, dto.submissionId);
        if (winner) return this.reconcile(winner, dto);

        const now = new Date();
        const windowStart = new Date(now.getTime() - this.windowSeconds * 1000);
        const emailRequests = await this.recentRequests(manager, 'email', dto.email, windowStart);
        const ipRequests = await this.recentRequests(manager, 'clientIpHash', ipHash, windowStart);
        const retryAfterSeconds = Math.max(
          this.retryAfter(emailRequests, this.emailLimit, now),
          this.retryAfter(ipRequests, this.ipLimit, now),
        );
        if (retryAfterSeconds > 0) throw supportError.rateLimited(retryAfterSeconds);

        const entity = manager.getRepository(SupportRequestEntity).create({
          id: randomUUID(),
          submissionId: dto.submissionId,
          reference: this.createReference(),
          email: dto.email,
          subject: dto.subject,
          message: dto.message,
          status: 'RECEIVED',
          clientIpHash: ipHash,
          createdAt: now,
        });
        const saved = await manager.getRepository(SupportRequestEntity).save(entity);
        return this.success(saved, true);
      });
      this.logger.log({ event: 'support_request_recorded', outcome: result.created ? 'created' : 'replayed' });
      return result;
    } catch (error: unknown) {
      if (error instanceof SupportHttpException) throw error;
      if (this.isDuplicate(error)) {
        const winner = await this.findBySubmissionId(this.dataSource.manager, dto.submissionId);
        if (winner) return this.reconcile(winner, dto);
      }
      this.logger.error({ event: 'support_request_persistence_failed', reason: 'database_operation_failed' });
      throw supportError.unavailable();
    }
  }

  private async lockRateLimitSubjects(manager: EntityManager, emailHash: string, ipHash: string): Promise<void> {
    const repository = manager.getRepository(SupportRequestRateLimitSubjectEntity);
    await repository.createQueryBuilder().insert().values([
      { id: randomUUID(), scope: 'EMAIL', subjectHash: emailHash },
      { id: randomUUID(), scope: 'CLIENT_IP', subjectHash: ipHash },
    ]).orIgnore().execute();

    const locked = await repository.createQueryBuilder('subject')
      .addSelect('subject.subjectHash')
      .where('(subject.scope = :emailScope AND subject.subjectHash = :emailHash) OR (subject.scope = :ipScope AND subject.subjectHash = :ipHash)', {
        emailScope: 'EMAIL' satisfies SupportRateLimitScope,
        emailHash,
        ipScope: 'CLIENT_IP' satisfies SupportRateLimitScope,
        ipHash,
      })
      .orderBy('subject.scope', 'ASC')
      .addOrderBy('subject.subjectHash', 'ASC')
      .setLock('pessimistic_write')
      .getMany();
    if (locked.length !== 2) throw new Error('Support rate-limit lock rows are unavailable.');
  }

  private async recentRequests(manager: EntityManager, field: 'email' | 'clientIpHash', value: string, windowStart: Date): Promise<readonly SupportRequestEntity[]> {
    const query = manager.getRepository(SupportRequestEntity).createQueryBuilder('request');
    if (field === 'email') query.where('request.email = :value', { value });
    else query.where('request.clientIpHash = :value', { value });
    return query
      .andWhere('request.createdAt > :windowStart', { windowStart })
      .orderBy('request.createdAt', 'ASC')
      .getMany();
  }

  private retryAfter(requests: readonly SupportRequestEntity[], limit: number, now: Date): number {
    if (requests.length < limit) return 0;
    const oldestRelevant = requests[requests.length - limit];
    if (!oldestRelevant) return 0;
    const availableAt = oldestRelevant.createdAt.getTime() + this.windowSeconds * 1000;
    return Math.max(1, Math.ceil((availableAt - now.getTime()) / 1000));
  }

  private async findBySubmissionId(manager: EntityManager, submissionId: string): Promise<SupportRequestEntity | null> {
    return manager.getRepository(SupportRequestEntity).createQueryBuilder('request')
      .addSelect(['request.submissionId', 'request.email', 'request.subject', 'request.message'])
      .where('request.submissionId = :submissionId', { submissionId })
      .getOne();
  }

  private reconcile(existing: SupportRequestEntity, dto: CreateSupportRequestDto): SupportResult {
    if (existing.email !== dto.email || existing.subject !== dto.subject || existing.message !== dto.message) throw supportError.conflict();
    return this.success(existing, false);
  }

  private success(entity: SupportRequestEntity, created: boolean): SupportResult {
    return {
      created,
      message: 'Your support request has been recorded.',
      data: { request: { reference: entity.reference, status: entity.status, receivedAt: entity.createdAt.toISOString() } },
    };
  }

  private normalizeClientIp(value: string): string {
    const normalized = value.trim().toLowerCase();
    if (normalized.length < 1 || normalized.length > 64 || /[\r\n]/.test(normalized)) throw supportError.unavailable();
    return normalized;
  }

  private hashSubject(scope: SupportRateLimitScope, value: string): string {
    return createHmac('sha256', this.hashSecret).update(`support:${scope}:`, 'utf8').update(value, 'utf8').digest('hex');
  }

  private createReference(): string {
    return `SUP-${randomUUID().replaceAll('-', '').slice(0, 24).toUpperCase()}`;
  }

  private isDuplicate(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'errno' in driverError && driverError.errno === 1062;
  }
}
