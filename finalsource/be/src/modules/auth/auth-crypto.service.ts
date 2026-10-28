import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

@Injectable()
export class AuthCryptoService {
  private readonly key: string;

  constructor(config: ConfigService) {
    this.key = config.getOrThrow<string>('app.authHmacSecret');
  }

  generateCode(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  digestCode(registrationId: string, version: number, code: string): string {
    return this.digest(`code\0${registrationId}\0${version}\0${code}`);
  }

  digestSubject(domain: 'account' | 'email' | 'ip' | 'registration' | 'session' | 'recovery', value: string): string {
    return this.digest(`${domain}\0${value}`);
  }

  matches(expectedHex: string, candidateHex: string): boolean {
    const expected = Buffer.from(expectedHex, 'hex');
    const candidate = Buffer.from(candidateHex, 'hex');
    return expected.length === candidate.length && timingSafeEqual(expected, candidate);
  }

  private digest(value: string): string {
    return createHmac('sha256', this.key).update(value, 'utf8').digest('hex');
  }
}
