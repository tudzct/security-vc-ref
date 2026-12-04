import { registerAs } from '@nestjs/config';

export default registerAs('mail', () => ({
  host: process.env.MAILPIT_HOST ?? 'mailpit',
  port: Number.parseInt(process.env.MAILPIT_PORT ?? '1025', 10),
  from: process.env.MAIL_FROM ?? 'no-reply@clicon.local',
}));
