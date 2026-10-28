import { Injectable, Logger } from '@nestjs/common';

type SecurityEvent = 'REGISTRATION' | 'VERIFICATION' | 'VERIFICATION_DELIVERY' | 'VERIFICATION_RESEND' | 'AUTH_RATE_LIMIT' | 'LOGIN' | 'SESSION' | 'PASSWORD_RECOVERY_REQUEST' | 'PASSWORD_RECOVERY_DELIVERY' | 'PASSWORD_RESET' | 'PASSWORD_CHANGE';
type SecurityOutcome = 'SUCCESS' | 'REJECTED' | 'BLOCKED' | 'FAILED';

@Injectable()
export class SecurityEventLogger {
  private readonly logger = new Logger('AuthSecurityEvent');

  record(event: SecurityEvent, outcome: SecurityOutcome, reason: string): void {
    this.logger.log(JSON.stringify({ event, outcome, reason }));
  }
}
