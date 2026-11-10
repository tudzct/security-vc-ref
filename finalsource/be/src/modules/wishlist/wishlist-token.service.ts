import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

@Injectable()
export class WishlistTokenService {
  private readonly secret: string;
  private readonly lifetimeSeconds: number;

  constructor(private readonly config: ConfigService) {
    this.secret = config.getOrThrow<string>('app.authHmacSecret');
    this.lifetimeSeconds = config.getOrThrow<number>('app.wishlistLifetimeSeconds');
  }

  issue(): { cookieValue: string; tokenHash: string } {
    const token = randomBytes(32).toString('base64url');
    return { cookieValue: `${token}.${this.sign(token)}`, tokenHash: this.hash(token) };
  }

  verify(cookieValue: string | undefined): { tokenHash: string } | null {
    if (!cookieValue) return null;
    const [token, signature, extra] = cookieValue.split('.');
    if (extra !== undefined || !tokenPattern.test(token ?? '') || !tokenPattern.test(signature ?? '')) return null;
    const expected = this.sign(token);
    const suppliedBytes = Buffer.from(signature, 'base64url');
    const expectedBytes = Buffer.from(expected, 'base64url');
    if (suppliedBytes.length !== expectedBytes.length || !timingSafeEqual(suppliedBytes, expectedBytes)) return null;
    return { tokenHash: this.hash(token) };
  }

  cookieHeader(value: string): string {
    const secure = this.config.getOrThrow<string>('app.nodeEnv') === 'production' ? '; Secure' : '';
    return `clicon_wishlist=${value}; Max-Age=${this.lifetimeSeconds}; Path=/api/v1/wishlist; HttpOnly; SameSite=Lax${secure}`;
  }

  readCookie(header: string | undefined): string | undefined {
    if (!header) return undefined;
    for (const segment of header.split(';')) {
      const [name, ...parts] = segment.trim().split('=');
      if (name === 'clicon_wishlist') return parts.join('=');
    }
    return undefined;
  }

  private sign(token: string): string {
    return createHmac('sha256', this.secret).update('wishlist:', 'utf8').update(token, 'utf8').digest('base64url');
  }

  private hash(token: string): string {
    return createHash('sha256').update(token, 'utf8').digest('hex');
  }
}
