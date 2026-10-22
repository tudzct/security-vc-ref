import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean),
  authHmacSecret: process.env.AUTH_HMAC_SECRET,
  sessionLifetimeSeconds: Number.parseInt(process.env.SESSION_LIFETIME_SECONDS!, 10),
  bcryptWorkFactor: Number.parseInt(process.env.BCRYPT_WORK_FACTOR!, 10),
  loginEmailMaxAttempts: Number.parseInt(process.env.LOGIN_EMAIL_MAX_ATTEMPTS!, 10),
  loginIpMaxAttempts: Number.parseInt(process.env.LOGIN_IP_MAX_ATTEMPTS!, 10),
  loginRateLimitWindowSeconds: Number.parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_SECONDS!, 10),
  recoveryEmailMaxAttempts: Number.parseInt(process.env.RECOVERY_EMAIL_MAX_ATTEMPTS!, 10),
  recoveryRequestIpMaxAttempts: Number.parseInt(process.env.RECOVERY_REQUEST_IP_MAX_ATTEMPTS!, 10),
  recoveryTokenMaxAttempts: Number.parseInt(process.env.RECOVERY_TOKEN_MAX_ATTEMPTS!, 10),
  recoveryResetIpMaxAttempts: Number.parseInt(process.env.RECOVERY_RESET_IP_MAX_ATTEMPTS!, 10),
  recoveryRateLimitWindowSeconds: Number.parseInt(process.env.RECOVERY_RATE_LIMIT_WINDOW_SECONDS!, 10),
  recoveryTokenLifetimeSeconds: Number.parseInt(process.env.RECOVERY_TOKEN_LIFETIME_SECONDS!, 10),
  recoveryRetentionSeconds: Number.parseInt(process.env.RECOVERY_RETENTION_SECONDS!, 10),
  frontendOrigin: process.env.FRONTEND_ORIGIN,
  smtpHost: process.env.SMTP_HOST ?? 'mailpit',
  smtpPort: Number.parseInt(process.env.SMTP_PORT ?? '1025', 10),
  smtpFrom: process.env.SMTP_FROM ?? 'no-reply@clicon.local',
}));
