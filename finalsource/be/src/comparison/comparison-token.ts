import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export function issueComparisonToken(secret: string, tokenBytes: number): string {
  const payload = randomBytes(tokenBytes).toString('base64url');
  const signature = signComparisonPayload(payload, secret);
  return `${payload}.${signature}`;
}

export function isValidComparisonToken(token: string | undefined, secret: string, tokenBytes: number): token is string {
  if (typeof token !== 'string') return false;
  const separator = token.indexOf('.');
  if (separator <= 0 || separator !== token.lastIndexOf('.')) return false;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^[A-Za-z0-9_-]+$/.test(payload) || !/^[A-Za-z0-9_-]{43}$/.test(signature)) return false;
  if (Buffer.from(payload, 'base64url').length !== tokenBytes) return false;
  const expected = Buffer.from(signComparisonPayload(payload, secret), 'base64url');
  const actual = Buffer.from(signature, 'base64url');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function signComparisonPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload, 'utf8').digest('base64url');
}
