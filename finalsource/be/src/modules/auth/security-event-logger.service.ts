import { Injectable, Logger } from '@nestjs/common';

type SecurityEvent = 'REGISTRATION' | 'VERIFICATION' | 'VERIFICATION_DELIVERY' | 'VERIFICATION_RESEND' | 'AUTH_RATE_LIMIT';
type SecurityOutcome = 'SUCCESS' | 'REJECTED' | 'BLOCKED' | 'FAILED';

@Injectable()
export class SecurityEventLogger {
  private readonly logger = new Logger('AuthSecurityEvent');

  record(event: SecurityEvent, outcome: SecurityOutcome, reason: string): void {
    this.logger.log(JSON.stringify({ event, outcome, reason }));
  }
}
