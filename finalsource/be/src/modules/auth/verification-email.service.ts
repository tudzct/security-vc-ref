import { Injectable } from '@nestjs/common';
import { Socket } from 'node:net';

@Injectable()
export class VerificationEmailService {
  async send(email: string, code: string, correlationId: string): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      const socket = new Socket(); let buffer = ''; let stage = 0;
      const commands = ['EHLO clicon.local\r\n', 'MAIL FROM:<no-reply@clicon.local>\r\n', `RCPT TO:<${email}>\r\n`, 'DATA\r\n', `Subject: Clicon verification\r\nX-Correlation-ID: ${correlationId}\r\nContent-Type: text/plain\r\n\r\nYour verification code is ${code}\r\n.\r\n`, 'QUIT\r\n'];
      const timer = setTimeout(() => { socket.destroy(); reject(new Error('SMTP deadline exceeded')); }, 10_000);
      socket.connect(1025, process.env.SMTP_HOST ?? 'mailpit');
      socket.on('data', (chunk) => { buffer += chunk.toString(); if (!/\r\n$/.test(buffer)) return; const status = Number(buffer.slice(0, 3)); buffer = ''; if (status >= 400) { clearTimeout(timer); socket.destroy(); reject(new Error('SMTP rejected')); return; } if (stage < commands.length) socket.write(commands[stage++]); if (stage === commands.length && status === 250) { clearTimeout(timer); socket.end(); resolve(); } });
      socket.on('error', (error) => { clearTimeout(timer); reject(error); });
    });
  }
}
