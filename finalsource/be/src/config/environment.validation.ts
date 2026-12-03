interface Environment {
  NODE_ENV?: string;
  PORT?: string;
  CORS_ORIGINS?: string;
  DB_HOST?: string;
  DB_PORT?: string;
  DB_USERNAME?: string;
  DB_PASSWORD?: string;
  DB_DATABASE?: string;
  JWT_SECRET?: string;
  VERIFICATION_HMAC_SECRET?: string;
  LIMITER_HMAC_SECRET?: string;
  COMPARISON_HMAC_SECRET?: string;
  COMPARISON_TOKEN_BYTES?: string;
  COMPARISON_TOKEN_MAX_AGE_SECONDS?: string;
  MAILPIT_HOST?: string;
  MAILPIT_PORT?: string;
  MAIL_FROM?: string;
  CHECKOUT_CONTEXT_COOKIE_NAME?: string;
  CHECKOUT_CONTEXT_COOKIE_PATH?: string;
  CHECKOUT_CONTEXT_COOKIE_HTTP_ONLY?: string;
  CHECKOUT_CONTEXT_COOKIE_SAME_SITE?: string;
  CHECKOUT_CONTEXT_TOKEN_BYTES?: string;
  CHECKOUT_CONTEXT_COOKIE_MAX_AGE_SECONDS?: string;
  CHECKOUT_QUOTE_LIFETIME_SECONDS?: string;
  CHECKOUT_RESULT_RETENTION_SECONDS?: string;
  CHECKOUT_SHIPPING_CENTS?: string;
  CHECKOUT_ORDER_NUMBER_PREFIX?: string;
  [key: string]: string | undefined;
}

const required = ['DB_HOST', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE', 'JWT_SECRET', 'VERIFICATION_HMAC_SECRET', 'LIMITER_HMAC_SECRET', 'COMPARISON_HMAC_SECRET'] as const;

export function validateEnvironment(environment: Environment): Environment {
  const missing = required.filter((key) => !environment[key]?.trim());
  if (missing.length > 0) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  const nodeEnv = environment.NODE_ENV ?? 'development';
  if (nodeEnv !== 'development') throw new Error('NODE_ENV must be development for this research runtime');
  for (const [name, value] of [['PORT', environment.PORT ?? '3000'], ['DB_PORT', environment.DB_PORT ?? '3306']]) {
    const port = Number(value);
    if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error(`${name} must be a valid TCP port`);
  }
  const secret = environment.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith('replace-') || secret.startsWith('change-')) {
    throw new Error('JWT_SECRET must be a strong external secret');
  }
  for (const name of ['VERIFICATION_HMAC_SECRET','LIMITER_HMAC_SECRET','COMPARISON_HMAC_SECRET'] as const) {
    const value=environment[name];
    if (!value || value.length < 32 || value.startsWith('replace-') || value.startsWith('change-')) throw new Error(`${name} must be a strong external secret`);
  }
  const comparisonTokenBytes = Number(environment.COMPARISON_TOKEN_BYTES ?? '32');
  if (!Number.isSafeInteger(comparisonTokenBytes) || comparisonTokenBytes < 32 || comparisonTokenBytes > 128) throw new Error('COMPARISON_TOKEN_BYTES must be between 32 and 128');
  const comparisonTokenMaxAge = Number(environment.COMPARISON_TOKEN_MAX_AGE_SECONDS ?? '604800');
  if (!Number.isSafeInteger(comparisonTokenMaxAge) || comparisonTokenMaxAge < 1 || comparisonTokenMaxAge > 604800) throw new Error('COMPARISON_TOKEN_MAX_AGE_SECONDS must be between 1 and 604800');
  const mailPort=Number(environment.MAILPIT_PORT ?? '1025');
  if (!Number.isInteger(mailPort)||mailPort<1||mailPort>65535) throw new Error('MAILPIT_PORT must be a valid TCP port');
  const checkoutValues: Array<[string, string | undefined, number]> = [
    ['CHECKOUT_CONTEXT_TOKEN_BYTES', environment.CHECKOUT_CONTEXT_TOKEN_BYTES, 32],
    ['CHECKOUT_CONTEXT_COOKIE_MAX_AGE_SECONDS', environment.CHECKOUT_CONTEXT_COOKIE_MAX_AGE_SECONDS, 7 * 24 * 60 * 60],
    ['CHECKOUT_QUOTE_LIFETIME_SECONDS', environment.CHECKOUT_QUOTE_LIFETIME_SECONDS, 15 * 60],
    ['CHECKOUT_RESULT_RETENTION_SECONDS', environment.CHECKOUT_RESULT_RETENTION_SECONDS, 7 * 24 * 60 * 60],
    ['CHECKOUT_SHIPPING_CENTS', environment.CHECKOUT_SHIPPING_CENTS, 500],
  ];
  for (const [name, configured, fallback] of checkoutValues) {
    const value = configured === undefined ? fallback : Number(configured);
    if (!Number.isSafeInteger(value) || value < 1) throw new Error(`${name} must be a positive safe integer`);
  }
  const tokenBytes = Number(environment.CHECKOUT_CONTEXT_TOKEN_BYTES ?? '32');
  if (tokenBytes !== 32) throw new Error('CHECKOUT_CONTEXT_TOKEN_BYTES must remain 32 for the approved checkout-context token format');
  const quoteLifetime = Number(environment.CHECKOUT_QUOTE_LIFETIME_SECONDS ?? String(15 * 60));
  const shippingCents = Number(environment.CHECKOUT_SHIPPING_CENTS ?? '500');
  if (quoteLifetime !== 15 * 60) throw new Error('CHECKOUT_QUOTE_LIFETIME_SECONDS must match the approved 15-minute quote window');
  if (shippingCents !== 500) throw new Error('CHECKOUT_SHIPPING_CENTS must match the approved checkout experiment fixture');
  const cookieMaxAge = Number(environment.CHECKOUT_CONTEXT_COOKIE_MAX_AGE_SECONDS ?? String(7 * 24 * 60 * 60));
  const resultRetention = Number(environment.CHECKOUT_RESULT_RETENTION_SECONDS ?? String(7 * 24 * 60 * 60));
  if (cookieMaxAge < 7 * 24 * 60 * 60 || resultRetention < 7 * 24 * 60 * 60) throw new Error('Checkout context and result retention must be at least seven days');
  if (cookieMaxAge < resultRetention) throw new Error('CHECKOUT_CONTEXT_COOKIE_MAX_AGE_SECONDS must cover CHECKOUT_RESULT_RETENTION_SECONDS');
  const cookieName = environment.CHECKOUT_CONTEXT_COOKIE_NAME ?? 'clicon_checkout';
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(cookieName)) throw new Error('CHECKOUT_CONTEXT_COOKIE_NAME must be a valid cookie token');
  const cookiePath = environment.CHECKOUT_CONTEXT_COOKIE_PATH ?? '/api/v1';
  if (!/^\/(?!\/)[A-Za-z0-9/_-]*$/.test(cookiePath)) throw new Error('CHECKOUT_CONTEXT_COOKIE_PATH must be a safe absolute cookie path');
  const cookieHttpOnly = environment.CHECKOUT_CONTEXT_COOKIE_HTTP_ONLY ?? 'true';
  if (cookieHttpOnly !== 'true') throw new Error('CHECKOUT_CONTEXT_COOKIE_HTTP_ONLY must remain true');
  const cookieSameSite = environment.CHECKOUT_CONTEXT_COOKIE_SAME_SITE ?? 'Lax';
  if (!['Strict', 'Lax'].includes(cookieSameSite)) throw new Error('CHECKOUT_CONTEXT_COOKIE_SAME_SITE must be Strict or Lax');
  const orderPrefix = environment.CHECKOUT_ORDER_NUMBER_PREFIX ?? 'CL';
  if (!/^[A-Za-z0-9-]{1,11}$/.test(orderPrefix)) throw new Error('CHECKOUT_ORDER_NUMBER_PREFIX must be a short display prefix');
  const origins = environment.CORS_ORIGINS?.split(',').map((value) => value.trim()) ?? [];
  if (origins.length === 0 || origins.includes('*')) throw new Error('CORS_ORIGINS must contain explicit trusted origins');
  return environment;
}
