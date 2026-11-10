import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

@Injectable()
export class ComparisonTokenService {
  private readonly secret: string;
  private readonly lifetimeSeconds: number;

  constructor(private readonly config: ConfigService) {
    this.secret = config.getOrThrow<string>('app.authHmacSecret');
    this.lifetimeSeconds = config.getOrThrow<number>('app.comparisonLifetimeSeconds');
  }

  issue(): { cookieValue: string; tokenHash: string } {
    const token = randomBytes(32).toString('base64url');
    return { cookieValue: `${token}.${this.sign(token)}`, tokenHash: this.hash(token) };
  }

  verify(cookieValue: string | undefined): { tokenHash: string } | null {
    if (!cookieValue) return null;
    const [token, signature, extra] = cookieValue.split('.');
    if (extra !== undefined || !tokenPattern.test(token ?? '') || !tokenPattern.test(signature ?? '')) return null;
    const expected = Buffer.from(this.sign(token), 'base64url');
    const supplied = Buffer.from(signature, 'base64url');
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
    return { tokenHash: this.hash(token) };
  }

  cookieHeader(value: string): string {
    const secure = this.config.getOrThrow<string>('app.nodeEnv') === 'production' ? '; Secure' : '';
    return `clicon_comparison=${value}; Max-Age=${this.lifetimeSeconds}; Path=/api/v1/comparison; HttpOnly; SameSite=Lax${secure}`;
  }

  readCookie(header: string | undefined): string | undefined {
    if (!header) return undefined;
    for (const segment of header.split(';')) {
      const [name, ...parts] = segment.trim().split('=');
      if (name === 'clicon_comparison') return parts.join('=');
    }
    return undefined;
  }

  private sign(token: string): string {
    return createHmac('sha256', this.secret).update('comparison:', 'utf8').update(token, 'utf8').digest('base64url');
  }

  private hash(token: string): string {
    return createHash('sha256').update(token, 'utf8').digest('hex');
  }
}
