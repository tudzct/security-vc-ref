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
  AUTH_HMAC_SECRET?: string;
  BROWSER_CONTEXT_LIFETIME_SECONDS?: string;
  WISHLIST_LIFETIME_SECONDS?: string;
  COMPARISON_LIFETIME_SECONDS?: string;
  SESSION_LIFETIME_SECONDS?: string;
  BCRYPT_WORK_FACTOR?: string;
  LOGIN_EMAIL_MAX_ATTEMPTS?: string;
  LOGIN_IP_MAX_ATTEMPTS?: string;
  LOGIN_RATE_LIMIT_WINDOW_SECONDS?: string;
  RECOVERY_EMAIL_MAX_ATTEMPTS?: string;
  RECOVERY_REQUEST_IP_MAX_ATTEMPTS?: string;
  RECOVERY_TOKEN_MAX_ATTEMPTS?: string;
  RECOVERY_RESET_IP_MAX_ATTEMPTS?: string;
  RECOVERY_RATE_LIMIT_WINDOW_SECONDS?: string;
  RECOVERY_TOKEN_LIFETIME_SECONDS?: string;
  RECOVERY_RETENTION_SECONDS?: string;
  PASSWORD_CHANGE_ACCOUNT_MAX_ATTEMPTS?: string;
  PASSWORD_CHANGE_IP_MAX_ATTEMPTS?: string;
  PASSWORD_CHANGE_RATE_LIMIT_WINDOW_SECONDS?: string;
  SUPPORT_RATE_LIMIT_HASH_SECRET?: string;
  SUPPORT_EMAIL_MAX_REQUESTS?: string;
  SUPPORT_IP_MAX_REQUESTS?: string;
  SUPPORT_RATE_LIMIT_WINDOW_SECONDS?: string;
  TRUST_PROXY_HOPS?: string;
  FRONTEND_ORIGIN?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_FROM?: string;
  [key: string]: string | undefined;
}

const required = [
  'DB_HOST',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_DATABASE',
  'JWT_SECRET',
  'AUTH_HMAC_SECRET',
  'BROWSER_CONTEXT_LIFETIME_SECONDS',
  'WISHLIST_LIFETIME_SECONDS',
  'COMPARISON_LIFETIME_SECONDS',
  'SESSION_LIFETIME_SECONDS',
  'BCRYPT_WORK_FACTOR',
  'LOGIN_EMAIL_MAX_ATTEMPTS',
  'LOGIN_IP_MAX_ATTEMPTS',
  'LOGIN_RATE_LIMIT_WINDOW_SECONDS',
  'RECOVERY_EMAIL_MAX_ATTEMPTS',
  'RECOVERY_REQUEST_IP_MAX_ATTEMPTS',
  'RECOVERY_TOKEN_MAX_ATTEMPTS',
  'RECOVERY_RESET_IP_MAX_ATTEMPTS',
  'RECOVERY_RATE_LIMIT_WINDOW_SECONDS',
  'RECOVERY_TOKEN_LIFETIME_SECONDS',
  'RECOVERY_RETENTION_SECONDS',
  'PASSWORD_CHANGE_ACCOUNT_MAX_ATTEMPTS',
  'PASSWORD_CHANGE_IP_MAX_ATTEMPTS',
  'PASSWORD_CHANGE_RATE_LIMIT_WINDOW_SECONDS',
  'SUPPORT_RATE_LIMIT_HASH_SECRET',
  'SUPPORT_EMAIL_MAX_REQUESTS',
  'SUPPORT_IP_MAX_REQUESTS',
  'SUPPORT_RATE_LIMIT_WINDOW_SECONDS',
  'TRUST_PROXY_HOPS',
  'FRONTEND_ORIGIN',
  'SMTP_HOST',
  'SMTP_FROM',
] as const;

function requireInteger(environment: Environment, name: keyof Environment, minimum: number, maximum: number): void {
  const value = environment[name];
  if (!value || !/^\d+$/.test(value)) throw new Error(`${String(name)} must be an integer`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) {
    throw new Error(`${String(name)} must be between ${minimum} and ${maximum}`);
  }
}

export function validateEnvironment(environment: Environment): Environment {
  const missing = required.filter((key) => !environment[key]?.trim());
  if (missing.length > 0) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  const nodeEnv = environment.NODE_ENV ?? 'development';
  if (nodeEnv !== 'development') throw new Error('NODE_ENV must be development for this research runtime');
  for (const [name, value] of [['PORT', environment.PORT ?? '3000'], ['DB_PORT', environment.DB_PORT ?? '3306'], ['SMTP_PORT', environment.SMTP_PORT ?? '1025']]) {
    const port = Number(value);
    if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error(`${name} must be a valid TCP port`);
  }
  const secret = environment.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith('replace-') || secret.startsWith('change-')) {
    throw new Error('JWT_SECRET must be a strong external secret');
  }
  const hmacSecret = environment.AUTH_HMAC_SECRET;
  if (!hmacSecret || hmacSecret.length < 32 || hmacSecret.startsWith('replace-') || hmacSecret.startsWith('change-')) {
    throw new Error('AUTH_HMAC_SECRET must be a strong external secret');
  }
  const supportHashSecret = environment.SUPPORT_RATE_LIMIT_HASH_SECRET;
  if (!supportHashSecret || supportHashSecret.length < 32 || supportHashSecret.startsWith('replace-') || supportHashSecret.startsWith('change-') || supportHashSecret === hmacSecret || supportHashSecret === secret) {
    throw new Error('SUPPORT_RATE_LIMIT_HASH_SECRET must be a strong independent external secret');
  }
  requireInteger(environment, 'SESSION_LIFETIME_SECONDS', 1, 86_400);
  requireInteger(environment, 'BROWSER_CONTEXT_LIFETIME_SECONDS', 604_800, 2_592_000);
  requireInteger(environment, 'WISHLIST_LIFETIME_SECONDS', 604_800, 604_800);
  requireInteger(environment, 'COMPARISON_LIFETIME_SECONDS', 604_800, 604_800);
  requireInteger(environment, 'BCRYPT_WORK_FACTOR', 10, 15);
  requireInteger(environment, 'LOGIN_EMAIL_MAX_ATTEMPTS', 1, 100);
  requireInteger(environment, 'LOGIN_IP_MAX_ATTEMPTS', 1, 1_000);
  requireInteger(environment, 'LOGIN_RATE_LIMIT_WINDOW_SECONDS', 1, 86_400);
  requireInteger(environment, 'RECOVERY_EMAIL_MAX_ATTEMPTS', 1, 100);
  requireInteger(environment, 'RECOVERY_REQUEST_IP_MAX_ATTEMPTS', 1, 1_000);
  requireInteger(environment, 'RECOVERY_TOKEN_MAX_ATTEMPTS', 1, 100);
  requireInteger(environment, 'RECOVERY_RESET_IP_MAX_ATTEMPTS', 1, 1_000);
  requireInteger(environment, 'RECOVERY_RATE_LIMIT_WINDOW_SECONDS', 1, 86_400);
  requireInteger(environment, 'RECOVERY_TOKEN_LIFETIME_SECONDS', 60, 86_400);
  requireInteger(environment, 'RECOVERY_RETENTION_SECONDS', 3_600, 2_592_000);
  requireInteger(environment, 'PASSWORD_CHANGE_ACCOUNT_MAX_ATTEMPTS', 1, 100);
  requireInteger(environment, 'PASSWORD_CHANGE_IP_MAX_ATTEMPTS', 1, 1_000);
  requireInteger(environment, 'PASSWORD_CHANGE_RATE_LIMIT_WINDOW_SECONDS', 1, 86_400);
  requireInteger(environment, 'SUPPORT_EMAIL_MAX_REQUESTS', 3, 3);
  requireInteger(environment, 'SUPPORT_IP_MAX_REQUESTS', 10, 10);
  requireInteger(environment, 'SUPPORT_RATE_LIMIT_WINDOW_SECONDS', 3_600, 3_600);
  requireInteger(environment, 'TRUST_PROXY_HOPS', 1, 1);
  try {
    const parsed = new URL(environment.FRONTEND_ORIGIN ?? '');
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) throw new Error('invalid origin');
  } catch {
    throw new Error('FRONTEND_ORIGIN must be an absolute HTTP(S) origin without credentials, path, query, or fragment');
  }
  const smtpFrom = environment.SMTP_FROM ?? '';
  if (/[\r\n]/.test(smtpFrom) || !/^[^<>\s@]+@[^<>\s@]+\.[^<>\s@]+$/.test(smtpFrom)) {
    throw new Error('SMTP_FROM must be a single email address without line breaks');
  }
  const origins = environment.CORS_ORIGINS?.split(',').map((value) => value.trim()) ?? [];
  if (origins.length === 0 || origins.includes('*')) throw new Error('CORS_ORIGINS must contain explicit trusted origins');
  return environment;
}
