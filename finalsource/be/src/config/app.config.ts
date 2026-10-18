import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean),
  authHmacSecret: process.env.AUTH_HMAC_SECRET,
  smtpHost: process.env.SMTP_HOST ?? 'mailpit',
  smtpPort: Number.parseInt(process.env.SMTP_PORT ?? '1025', 10),
  smtpFrom: process.env.SMTP_FROM ?? 'no-reply@clicon.local',
}));
