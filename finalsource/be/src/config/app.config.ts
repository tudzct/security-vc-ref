import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
  jwtSecret: process.env.JWT_SECRET,
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean),
  verificationHmacSecret: process.env.VERIFICATION_HMAC_SECRET,
  limiterHmacSecret: process.env.LIMITER_HMAC_SECRET,
  mailpitHost: process.env.MAILPIT_HOST ?? '127.0.0.1',
  mailpitPort: Number.parseInt(process.env.MAILPIT_PORT ?? '1025',10),
  mailFrom: process.env.MAIL_FROM ?? 'no-reply@clicon.local',
  checkoutContextCookieName: process.env.CHECKOUT_CONTEXT_COOKIE_NAME ?? 'clicon_checkout',
  checkoutContextCookiePath: process.env.CHECKOUT_CONTEXT_COOKIE_PATH ?? '/api/v1',
  checkoutContextCookieHttpOnly: (process.env.CHECKOUT_CONTEXT_COOKIE_HTTP_ONLY ?? 'true') === 'true',
  checkoutContextCookieSameSite: process.env.CHECKOUT_CONTEXT_COOKIE_SAME_SITE ?? 'Lax',
  checkoutContextTokenBytes: Number.parseInt(process.env.CHECKOUT_CONTEXT_TOKEN_BYTES ?? '32', 10),
  checkoutContextCookieMaxAgeSeconds: Number.parseInt(process.env.CHECKOUT_CONTEXT_COOKIE_MAX_AGE_SECONDS ?? '604800', 10),
  checkoutQuoteLifetimeSeconds: Number.parseInt(process.env.CHECKOUT_QUOTE_LIFETIME_SECONDS ?? '900', 10),
  checkoutResultRetentionSeconds: Number.parseInt(process.env.CHECKOUT_RESULT_RETENTION_SECONDS ?? '604800', 10),
  checkoutShippingCents: Number.parseInt(process.env.CHECKOUT_SHIPPING_CENTS ?? '500', 10),
  checkoutOrderNumberPrefix: process.env.CHECKOUT_ORDER_NUMBER_PREFIX ?? 'CL',
}));
