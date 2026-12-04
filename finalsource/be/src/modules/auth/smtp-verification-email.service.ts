import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { connect, type Socket } from 'node:net';
import { VerificationEmailService } from './verification-email.service';

@Injectable()
export class SmtpVerificationEmailService extends VerificationEmailService {
  private readonly logger = new Logger(SmtpVerificationEmailService.name);

  constructor(private readonly config: ConfigService) {
    super();
  }

  async sendVerificationCode(input: {
    recipient: string;
    code: string;
    registrationId: string;
    codeVersion: number;
    expiresAt: Date;
  }): Promise<void> {
    const host = this.config.get<string>('mail.host', 'mailpit');
    const port = this.config.get<number>('mail.port', 1025);
    const sender = this.config.get<string>('mail.from', 'no-reply@clicon.local');
    const correlation = createHash('sha256').update(`${input.registrationId}:${input.codeVersion}`).digest('hex').slice(0, 24);
    const messageId = `<${correlation}@clicon.local>`;
    const body = [
      `From: Clicon <${sender}>`,
      `To: ${input.recipient}`,
      'Subject: Your Clicon verification code',
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      `Message-ID: ${messageId}`,
      `X-Clicon-Correlation-ID: ${correlation}`,
      '',
      `Your Clicon verification code is ${input.code}.`,
      `It expires at ${input.expiresAt.toISOString()}.`,
      '',
    ].join('\r\n');

    const socket = connect({ host, port });
    socket.setEncoding('utf8');
    const deadline = setTimeout(() => socket.destroy(new Error('SMTP deadline exceeded')), 10_000);
    try {
      await this.transact(socket, sender, input.recipient, body);
    } finally {
      clearTimeout(deadline);
    }
  }

  async sendRecoveryLink(input: { recipient: string; recoveryCode: string; expiresAt: Date }): Promise<void> {
    const host = this.config.get<string>('mail.host', 'mailpit');
    const port = this.config.get<number>('mail.port', 1025);
    const sender = this.config.get<string>('mail.from', 'no-reply@clicon.local');
    const frontendOrigin = this.config.get<string[]>('app.corsOrigins')?.[0] ?? 'http://localhost:8080';
    const link = new URL('/reset-password', frontendOrigin);
    link.searchParams.set('code', input.recoveryCode);
    const body = [
      `From: Clicon <${sender}>`,
      `To: ${input.recipient}`,
      'Subject: Your Clicon password recovery link',
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      '',
      'Use this link to reset your Clicon password:',
      link.toString(),
      '',
      `This link expires at ${input.expiresAt.toISOString()}. Request a new link if it is no longer usable.`,
      '',
    ].join('\r\n');

    const socket = connect({ host, port });
    socket.setEncoding('utf8');
    const deadline = setTimeout(() => socket.destroy(new Error('SMTP deadline exceeded')), 10_000);
    try {
      await this.transact(socket, sender, input.recipient, body);
    } finally {
      clearTimeout(deadline);
    }
  }

  private async transact(socket: Socket, sender: string, recipient: string, body: string): Promise<void> {
    let buffer = '';
    const lines: string[] = [];
    const waiters: Array<(line: string) => void> = [];
    const fail = (error: Error) => {
      while (waiters.length) waiters.shift()?.(`__ERROR__${error.message}`);
    };
    socket.on('data', (chunk: string) => {
      buffer += chunk;
      let boundary = buffer.indexOf('\r\n');
      while (boundary >= 0) {
        const line = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const waiter = waiters.shift();
        if (waiter) waiter(line); else lines.push(line);
        boundary = buffer.indexOf('\r\n');
      }
    });
    socket.on('error', fail);
    socket.on('timeout', () => fail(new Error('SMTP deadline exceeded')));

    const readLine = (): Promise<string> => new Promise((resolve, reject) => {
      const existing = lines.shift();
      if (existing !== undefined) {
        if (existing.startsWith('__ERROR__')) reject(new Error(existing.slice(9)));
        else resolve(existing);
        return;
      }
      waiters.push((line) => line.startsWith('__ERROR__') ? reject(new Error(line.slice(9))) : resolve(line));
    });
    const readReply = async (): Promise<number> => {
      let code = 0;
      while (true) {
        const line = await readLine();
        const match = /^(\d{3})([ -])/.exec(line);
        if (!match) throw new Error('Malformed SMTP response');
        code = Number(match[1]);
        if (match[2] === ' ') return code;
      }
    };
    const command = async (text: string, expected: number): Promise<void> => {
      socket.write(`${text}\r\n`);
      const code = await readReply();
      if (code !== expected) throw new Error(`SMTP command rejected with ${code}`);
    };

    try {
      if ((await readReply()) !== 220) throw new Error('SMTP greeting rejected');
      await command('EHLO clicon.local', 250);
      await command(`MAIL FROM:<${sender}>`, 250);
      await command(`RCPT TO:<${recipient}>`, 250);
      await command('DATA', 354);
      const stuffed = body.replace(/(^|\r\n)\./g, '$1..');
      socket.write(`${stuffed}.\r\n`);
      const finalCode = await readReply();
      if (finalCode !== 250) throw new Error(`SMTP final acceptance rejected with ${finalCode}`);
      socket.write('QUIT\r\n');
    } catch (error: unknown) {
      this.logger.warn('Verification email delivery failed.');
      socket.destroy();
      throw error;
    } finally {
      if (!socket.destroyed) socket.end();
    }
  }
}
