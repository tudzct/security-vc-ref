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
}));
