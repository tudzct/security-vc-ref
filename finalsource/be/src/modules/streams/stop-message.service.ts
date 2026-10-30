import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { createPublicKey, verify } from 'node:crypto';
import type { SessionIdentity } from '../sessions/session-auth.guard';
import { safeMessage, uuidPattern } from '../sessions/session-data';
import type { StreamCommandDto } from './stream.dto';
@Injectable()
export class StopMessageService {
  private readonly logger = new Logger('StopMessageSecurity');
  verify(sessionId: string, key: string | undefined, body: StreamCommandDto, identity: SessionIdentity | undefined, signature: string | undefined, timestamp: string | undefined): void {
    if (!uuidPattern.test(sessionId) || !key?.trim()) throw new BadRequestException(safeMessage);
    try {
      if (!identity?.stopMessageKey || !signature || !/^[A-Za-z0-9_-]{86}$/.test(signature) || !timestamp || !/^(0|[1-9][0-9]{0,15})$/.test(timestamp)) throw new Error('proof');
      const at = Number(timestamp);
      if (!Number.isSafeInteger(at) || Math.abs(Date.now() - at) > 30000 || body.action !== 'STOP') throw new Error('proof');
      const proof = Buffer.from(signature, 'base64url');
      if (proof.length !== 64 || proof.toString('base64url') !== signature) throw new Error('proof');
      const publicKey = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: identity.stopMessageKey.x }, format: 'jwk' });
      const bytes = Buffer.from(JSON.stringify(['STOP', sessionId, body.expectedVersion, key, timestamp]), 'utf8');
      if (!verify(null, bytes, publicKey, proof)) throw new Error('proof');
      this.logger.log({ event: 'stop_message_authentication', outcome: 'accepted', scheme: 'ed25519' });
    } catch {
      this.logger.warn({ event: 'stop_message_authentication', outcome: 'rejected', scheme: 'ed25519' });
      throw new UnauthorizedException(safeMessage);
    }
  }
}
