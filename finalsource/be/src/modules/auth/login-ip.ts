import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import type { Request } from 'express';

export async function loginClientIp(request: Request): Promise<string> {
  const peer = (request.socket.remoteAddress ?? 'unknown').replace(/^::ffff:/, '');
  try {
    const addresses = await lookup('frontend', { all:true });
    if (addresses.some((address) => address.address === peer)) {
      const forwarded = request.headers['x-forwarded-for'];
      if (typeof forwarded === 'string' && isIP(forwarded)) return forwarded;
    }
  } catch { /* Use the socket address when the proxy cannot be verified. */ }
  return peer;
}
