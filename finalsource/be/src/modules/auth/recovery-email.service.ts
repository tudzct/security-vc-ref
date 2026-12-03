import { Injectable } from '@nestjs/common';
import { createConnection, type Socket } from 'node:net';

@Injectable()
export class RecoveryEmailService {
  async send(recipient: string, link: string): Promise<void> {
    if (/[^\x21-\x7e]/.test(recipient) || /[\r\n<>]/.test(recipient) || /[\r\n]/.test(link)) throw new Error('Invalid delivery input');
    const socket: Socket = createConnection({ host: 'mailpit', port: 1025 });
    const deadline = setTimeout(() => socket.destroy(new Error('Delivery deadline exceeded')), 10_000);
    let buffer = ''; const replies: string[] = [];
    let pending: { resolve: (line: string) => void; reject: (error: Error) => void } | undefined;
    let failure: Error | undefined;
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => { buffer += chunk; let n = buffer.indexOf('\r\n'); while (n >= 0) { const line = buffer.slice(0, n); buffer = buffer.slice(n + 2); if (/^\d{3} /.test(line)) { if (pending) { const p = pending; pending = undefined; p.resolve(line); } else replies.push(line); } n = buffer.indexOf('\r\n'); } });
    const fail = (error: Error): void => { failure = error; if (pending) { const p = pending; pending = undefined; p.reject(error); } };
    socket.on('error', fail); socket.on('close', () => fail(new Error('SMTP closed')));
    const reply = async (expected: number): Promise<void> => { if (failure) throw failure; const line = replies.shift() ?? await new Promise<string>((resolve, reject) => { pending = { resolve, reject }; }); if (Number(line.slice(0, 3)) !== expected) throw new Error('SMTP rejected delivery'); };
    const command = async (value: string, expected: number): Promise<void> => { socket.write(`${value}\r\n`); await reply(expected); };
    try { await reply(220); await command('EHLO localhost', 250); await command('MAIL FROM:<noreply@clicon.invalid>', 250); await command(`RCPT TO:<${recipient}>`, 250); await command('DATA', 354); socket.write(['From: Clicon <noreply@clicon.invalid>', `To: <${recipient}>`, 'Subject: Password recovery', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', '', `Open ${link}`, 'The link expires after 15 minutes. Request a new link if it is no longer usable.', '.', ''].join('\r\n')); await reply(250); }
    finally { clearTimeout(deadline); socket.destroy(); }
  }
}
