import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { Socket } from 'node:net';

export interface VerificationEmailInput {
  recipient: string;
  code: string;
  registrationId: string;
  codeVersion: number;
  expiresAt: Date;
}

export interface VerificationEmailService {
  send(input: VerificationEmailInput): Promise<void>;
  sendRecovery(input: PasswordRecoveryEmailInput): Promise<void>;
  assertAvailable(): Promise<void>;
}

export interface PasswordRecoveryEmailInput {
  recipient: string;
  recoveryCode: string;
  requestId: string;
  expiresAt: Date;
  frontendBaseUrl: string;
}

export const VERIFICATION_EMAIL_SERVICE = Symbol('VERIFICATION_EMAIL_SERVICE');

@Injectable()
export class MailpitVerificationEmailService implements VerificationEmailService {
  private readonly host: string;
  private readonly port: number;
  private readonly timeoutMs: number;

  constructor(config: ConfigService) {
    this.host = config.getOrThrow<string>('app.smtpHost');
    this.port = config.getOrThrow<number>('app.smtpPort');
    this.timeoutMs = config.getOrThrow<number>('app.smtpTimeoutMs');
  }

  async send(input: VerificationEmailInput): Promise<void> {
    const correlationId = `${input.registrationId}.${input.codeVersion}`;
    const messageId = `<${correlationId}.${randomUUID()}@clicon.local>`;
    const body = [
      `From: Clicon <no-reply@clicon.local>`,
      `To: ${input.recipient}`,
      `Subject: Verify your Clicon email`,
      `Message-ID: ${messageId}`,
      `X-Clicon-Correlation-ID: ${correlationId}`,
      'Content-Type: text/plain; charset=utf-8',
      '',
      `Your Clicon verification code is ${input.code}.`,
      `It expires at ${input.expiresAt.toISOString()}.`,
    ].join('\r\n');
    await this.smtpConversation(input.recipient, messageId, body);
  }

  async sendRecovery(input: PasswordRecoveryEmailInput): Promise<void> {
    const messageId = `<recovery.${input.requestId}.${randomUUID()}@clicon.local>`;
    const recoveryUrl = new URL('/reset-password', input.frontendBaseUrl);
    recoveryUrl.searchParams.set('code', input.recoveryCode);
    const body = [
      'From: Clicon <no-reply@clicon.local>',
      `To: ${input.recipient}`,
      'Subject: Reset your Clicon password',
      `Message-ID: ${messageId}`,
      `X-Clicon-Correlation-ID: recovery.${input.requestId}`,
      'Content-Type: text/plain; charset=utf-8',
      '',
      'Use this link to reset your Clicon password:',
      recoveryUrl.toString(),
      `This link expires at ${input.expiresAt.toISOString()} (15 minutes after issuance).`,
      'If it is no longer available, request another recovery link.',
    ].join('\r\n');
    await this.smtpConversation(input.recipient, messageId, body);
  }

  async assertAvailable(): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      const socket = new Socket();
      let buffer = '';
      let settled = false;
      const finish = (error?: Error): void => {
        if (settled) return;
        settled = true;
        socket.destroy();
        if (error) reject(error);
        else resolve();
      };
      const timer = setTimeout(() => finish(new Error('SMTP availability deadline exceeded')), this.timeoutMs);
      socket.setTimeout(this.timeoutMs);
      socket.on('error', (error) => { clearTimeout(timer); finish(error); });
      socket.on('timeout', () => { clearTimeout(timer); finish(new Error('SMTP availability timeout')); });
      socket.on('data', (chunk: Buffer) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split('\r\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!/^\d{3}[ -]/.test(line) || line[3] === '-') continue;
          const status = Number(line.slice(0, 3));
          if (status !== 220) {
            clearTimeout(timer);
            finish(new Error('SMTP availability rejected'));
            return;
          }
          clearTimeout(timer);
          socket.write('QUIT\r\n');
          finish();
          return;
        }
      });
      socket.connect(this.port, this.host);
    });
  }

  private async smtpConversation(recipient: string, messageId: string, body: string): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      const socket = new Socket();
      let buffer = '';
      let step = 0;
      let settled = false;
      const commands = [
        'EHLO clicon.local\r\n',
        'MAIL FROM:<no-reply@clicon.local>\r\n',
        `RCPT TO:<${recipient}>\r\n`,
        'DATA\r\n',
        `${body.replace(/\r?\n\./g, '\r\n..')}\r\n.\r\n`,
        'QUIT\r\n',
      ];
      const expected = [220, 250, 250, 250, 354, 250, 221];
      const finish = (error?: Error): void => {
        if (settled) return;
        settled = true;
        socket.destroy();
        if (error) reject(error);
        else resolve();
      };
      const timer = setTimeout(() => finish(new Error(`SMTP deadline exceeded for ${messageId}`)), this.timeoutMs);
      socket.setTimeout(this.timeoutMs);
      socket.on('error', (error) => { clearTimeout(timer); finish(error); });
      socket.on('timeout', () => { clearTimeout(timer); finish(new Error('SMTP socket timeout')); });
      socket.on('data', (chunk: Buffer) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split('\r\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!/^\d{3}[ -]/.test(line) || line[3] === '-') continue;
          const status = Number(line.slice(0, 3));
          if (status !== expected[step]) {
            clearTimeout(timer);
            finish(new Error(`SMTP rejected step ${step}`));
            return;
          }
          if (step === 5) {
            step += 1;
            socket.write(commands[5]);
            clearTimeout(timer);
            finish();
            return;
          }
          socket.write(commands[step]);
          step += 1;
        }
      });
      socket.connect(this.port, this.host);
    });
  }
}
