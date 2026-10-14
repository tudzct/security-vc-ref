import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  jwtLifetimeSeconds: Number.parseInt(process.env.JWT_LIFETIME_SECONDS ?? '86400', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
}));
