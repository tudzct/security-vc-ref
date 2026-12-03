import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class RegistrationCleanupService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RegistrationCleanupService.name);
  private timer?: ReturnType<typeof setInterval>;
  constructor(private readonly database: DataSource) {}
  async onModuleInit(): Promise<void> {
    await this.clean();
    this.timer = setInterval(() => { void this.clean().catch(() => this.logger.error('auth.registration_cleanup.failed')); }, 3_600_000);
  }
  onModuleDestroy(): void { if (this.timer) clearInterval(this.timer); }
  private async clean(): Promise<void> {
    let count = 0;
    do {
      count = await this.database.transaction(async (manager) => {
        const rows: Array<{ id: string }> = await manager.query("SELECT id FROM pending_registrations WHERE expires_at<=UTC_TIMESTAMP(3) AND state IN ('PENDING','PENDING_DELIVERY') AND (email IS NOT NULL OR code_digest IS NOT NULL OR password_hash IS NOT NULL) LIMIT 200 FOR UPDATE");
        for (const row of rows) {
          const result: { affectedRows: number } = await manager.query('UPDATE pending_registrations SET email=NULL,full_name=NULL,password_hash=NULL,terms_accepted_at=NULL,code_digest=NULL,updated_at=UTC_TIMESTAMP(3) WHERE id=?', [row.id]);
          if (result.affectedRows !== 1) throw new Error('Pending cleanup update failed');
        }
        return rows.length;
      });
    } while (count === 200);
    do {
      count = await this.database.transaction(async (manager) => {
        const rows: Array<{ id: string }> = await manager.query('SELECT id FROM pending_registrations WHERE cleanup_eligible_at<=UTC_TIMESTAMP(3) LIMIT 200 FOR UPDATE');
        for (const row of rows) {
          const result: { affectedRows: number } = await manager.query('DELETE FROM pending_registrations WHERE id=?', [row.id]);
          if (result.affectedRows !== 1) throw new Error('Pending cleanup deletion failed');
        }
        return rows.length;
      });
    } while (count === 200);
    await this.database.query('DELETE FROM rate_limit_events WHERE expires_at<=UTC_TIMESTAMP(3) LIMIT 1000');
    await this.database.query('DELETE FROM rate_limit_buckets WHERE expires_at<=UTC_TIMESTAMP(3) AND NOT EXISTS (SELECT 1 FROM rate_limit_events WHERE bucket_id=rate_limit_buckets.id) LIMIT 1000');
  }
}
