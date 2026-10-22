import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Socket } from 'node:net';

export interface VerificationEmailDelivery {
  readonly accepted: boolean;
  readonly uncertain: boolean;
}

@Injectable()
export class VerificationEmailService {
  private readonly host: string;
  private readonly port: number;
  private readonly from: string;

  constructor(config: ConfigService) {
    this.host = config.getOrThrow<string>('app.smtpHost');
    this.port = config.getOrThrow<number>('app.smtpPort');
    this.from = config.getOrThrow<string>('app.smtpFrom');
  }

  async sendVerification(email: string, code: string, registrationId: string): Promise<VerificationEmailDelivery> {
    const message = [
      `From: Clicon <${this.from}>`,
      `To: ${email}`,
      'Subject: Verify your Clicon email',
      `Message-ID: <${registrationId}@clicon.local>`,
      'Content-Type: text/plain; charset=UTF-8',
      '',
      `Your Clicon verification code is ${code}. It expires in 10 minutes.`,
    ].join('\r\n');
    return this.deliver(email, message);
  }

  private deliver(recipient: string, message: string): Promise<VerificationEmailDelivery> {
    return new Promise((resolve) => {
      const socket = new Socket();
      let buffer = '';
      let step = 0;
      let dataSent = false;
      let settled = false;
      const finish = (result: VerificationEmailDelivery) => {
        if (settled) return;
        settled = true;
        socket.destroy();
        resolve(result);
      };
      const timer = setTimeout(() => finish({ accepted: false, uncertain: dataSent }), 10_000);
      socket.setEncoding('utf8');
      socket.on('error', () => finish({ accepted: false, uncertain: dataSent }));
      socket.on('close', () => {
        clearTimeout(timer);
        if (!settled) finish({ accepted: false, uncertain: dataSent });
      });
      socket.on('data', (chunk: string) => {
        buffer += chunk;
        if (!buffer.endsWith('\r\n')) return;
        const lines = buffer.trimEnd().split('\r\n');
        const last = lines.at(-1) ?? '';
        if (!/^\d{3} /.test(last)) return;
        buffer = '';
        const status = Number(last.slice(0, 3));
        if (status < 200 || status >= 400) return finish({ accepted: false, uncertain: dataSent });
        const commands = [
          'EHLO clicon.local\r\n',
          `MAIL FROM:<${this.from}>\r\n`,
          `RCPT TO:<${recipient}>\r\n`,
          'DATA\r\n',
          `${message.replace(/\r\n\./g, '\r\n..')}\r\n.\r\n`,
        ];
        if (step < commands.length) {
          if (step === commands.length - 1) dataSent = true;
          socket.write(commands[step]);
          step += 1;
        } else if (dataSent && status === 250) {
          clearTimeout(timer);
          socket.write('QUIT\r\n');
          finish({ accepted: true, uncertain: false });
        }
      });
      socket.connect(this.port, this.host);
    });
  }
}
