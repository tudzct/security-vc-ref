import { Injectable } from '@nestjs/common';
import { Socket, createConnection } from 'node:net';

@Injectable()
export class VerificationEmailService {
  async send(recipient: string, code: string, registrationId: string, version: number): Promise<void> {
    if (/[^\x21-\x7e]/.test(recipient) || /[\r\n<>]/.test(recipient)) throw new Error('Invalid recipient');
    const socket: Socket = createConnection({ host: 'mailpit', port: 1025 });
    const deadline = setTimeout(() => socket.destroy(new Error('Delivery deadline exceeded')), 10_000);
    let buffer = '';
    let pending: { resolve: (line: string) => void; reject: (error: Error) => void } | undefined;
    const replies: string[] = [];
    let failure: Error | undefined;
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      buffer += chunk;
      let boundary = buffer.indexOf('\r\n');
      while (boundary >= 0) {
        const line = buffer.slice(0, boundary); buffer = buffer.slice(boundary + 2);
        if (/^\d{3} /.test(line)) {
          if (pending) { const waiting = pending; pending = undefined; waiting.resolve(line); }
          else replies.push(line);
        }
        boundary = buffer.indexOf('\r\n');
      }
    });
    const fail = (error: Error): void => { failure = error; if (pending) { const waiting = pending; pending = undefined; waiting.reject(error); } };
    socket.on('error', fail);
    socket.on('close', () => fail(new Error('SMTP connection closed')));
    const reply = async (expected: number): Promise<void> => {
      if (failure) throw failure;
      const line = replies.shift() ?? await new Promise<string>((resolve, reject) => { pending = { resolve, reject }; });
      if (Number(line.slice(0, 3)) !== expected) throw new Error('SMTP rejected delivery');
    };
    const command = async (text: string, expected: number): Promise<void> => { socket.write(`${text}\r\n`); await reply(expected); };
    try {
      await reply(220);
      await command('EHLO localhost', 250);
      await command('MAIL FROM:<noreply@clicon.invalid>', 250);
      await command(`RCPT TO:<${recipient}>`, 250);
      await command('DATA', 354);
      const message = [
        'From: Clicon <noreply@clicon.invalid>', `To: <${recipient}>`,
        'Subject: Verify your email', `Message-ID: <${registrationId}.${version}@clicon.invalid>`,
        'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', '',
        `Your verification code is ${code}.`, '.', '',
      ].join('\r\n');
      socket.write(message); await reply(250);
    } finally { clearTimeout(deadline); socket.destroy(); }
  }
}
