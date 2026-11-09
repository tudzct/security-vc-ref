import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean),
  verificationCodeHmacSecret: process.env.VERIFICATION_CODE_HMAC_SECRET,
  rateLimitHmacSecret: process.env.RATE_LIMIT_HMAC_SECRET,
  sessionHmacSecret: process.env.SESSION_HMAC_SECRET,
  smtpHost: process.env.SMTP_HOST ?? 'mailpit',
  smtpPort: Number.parseInt(process.env.SMTP_PORT ?? '1025', 10),
  smtpTimeoutMs: Number.parseInt(process.env.SMTP_TIMEOUT_MS ?? '10000', 10),
}));
