import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, Socket } from 'node:net';
import { randomUUID } from 'node:crypto';

export interface VerificationEmail { recipient:string; code:string; registrationId:string; codeVersion:number; expiresAt:Date }
export interface RecoveryEmail { recipient:string; link:string; expiresAt:Date }
export abstract class VerificationEmailService {
  abstract send(message: VerificationEmail): Promise<void>;
  abstract sendRecovery(message: RecoveryEmail): Promise<void>;
  abstract assertAvailable(): Promise<void>;
}

@Injectable()
export class MailpitVerificationEmailService implements VerificationEmailService {
  constructor(private readonly config: ConfigService) {}

  async assertAvailable(): Promise<void> {
    const host=this.config.getOrThrow<string>('app.mailpitHost');
    const port=this.config.getOrThrow<number>('app.mailpitPort');
    await new Promise<void>((resolve,reject)=>{
      const socket:Socket=connect({host,port});
      let finished=false;
      const timer=setTimeout(()=>fail(new Error('smtp availability timeout')),5_000);
      const cleanup=()=>{clearTimeout(timer);socket.removeAllListeners();socket.destroy();};
      const fail=(error:Error)=>{if(finished)return;finished=true;cleanup();reject(error);};
      socket.setTimeout(5_000,()=>fail(new Error('smtp availability timeout')));
      socket.on('error',fail);
      socket.once('data',(chunk)=>{
        const greeting=chunk.toString('utf8');
        if(greeting.startsWith('220 ')){if(!finished){finished=true;cleanup();resolve();}}
        else fail(new Error('smtp unavailable'));
      });
    });
  }

  async sendRecovery(message: RecoveryEmail): Promise<void> {
    const host=this.config.getOrThrow<string>('app.mailpitHost');
    const port=this.config.getOrThrow<number>('app.mailpitPort');
    const from=this.config.getOrThrow<string>('app.mailFrom');
    const subject='Reset your Clicon password';
    const correlation=`${randomUUID()}@clicon.local`;
    const body=`Use this password recovery link: ${message.link}\nThis link expires at ${message.expiresAt.toISOString()}. If it expires or is no longer usable, request a new recovery link.`;
    await new Promise<void>((resolve,reject)=>{
      const socket:Socket=connect({host,port});
      let buffer=''; let pending:((value:{code:number;text:string})=>void)|null=null;
      let finished=false;
      const timer=setTimeout(()=>fail(new Error('smtp deadline')),10_000);
      const cleanup=()=>{clearTimeout(timer);socket.removeAllListeners();socket.destroy();};
      const fail=(error:Error)=>{if(finished)return;finished=true;cleanup();reject(error);};
      const succeed=()=>{if(finished)return;finished=true;cleanup();resolve();};
      const onLine=(line:string)=>{
        if (!pending) return;
        const match=/^(\d{3})([ -])(.*)$/.exec(line);
        if(!match)return;
        const code=Number(match[1]);
        if(match[2]==='-') return;
        const callback=pending;pending=null;callback({code,text:match[3]});
      };
      socket.setTimeout(10_000,()=>fail(new Error('smtp timeout')));
      socket.on('error',fail);
      socket.on('data',(chunk)=>{buffer+=chunk.toString('utf8');let at=buffer.indexOf('\n');while(at>=0){onLine(buffer.slice(0,at).replace(/\r$/,''));buffer=buffer.slice(at+1);at=buffer.indexOf('\n');}});
      const expect=(valid:(code:number)=>boolean,command?:string)=>new Promise<void>((ok,no)=>{
        const timeout=setTimeout(()=>no(new Error('smtp response timeout')),10_000);
        pending=({code})=>{clearTimeout(timeout);if(valid(code))ok();else no(new Error('smtp rejected'));};
        if(command)socket.write(`${command}\r\n`);
      });
      const run=async()=>{
        await expect(code=>code===220);
        await expect(code=>code===250,'EHLO clicon.local');
        await expect(code=>code===250,`MAIL FROM:<${from}>`);
        await expect(code=>code===250,`RCPT TO:<${message.recipient}>`);
        await expect(code=>code===354,'DATA');
        const safeBody=body.replace(/[\r\n]/g,' ');
        socket.write(`From: Clicon <${from}>\r\nTo: <${message.recipient}>\r\nSubject: ${subject}\r\nMessage-ID: <${correlation}>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${safeBody}\r\n.\r\n`);
        await expect(code=>code===250);
        socket.write('QUIT\r\n');
        succeed();
      };
      void run().catch(error=>fail(error instanceof Error?error:new Error('smtp failure')));
    });
  }

  async send(message: VerificationEmail): Promise<void> {
    const host=this.config.getOrThrow<string>('app.mailpitHost');
    const port=this.config.getOrThrow<number>('app.mailpitPort');
    const from=this.config.getOrThrow<string>('app.mailFrom');
    const subject='Verify your email address';
    const correlation=`${message.registrationId}.v${message.codeVersion}@clicon.local`;
    const body=`Your verification code is ${message.code}. It expires at ${message.expiresAt.toISOString()}.`;
    await new Promise<void>((resolve,reject)=>{
      const socket:Socket=connect({host,port});
      let buffer=''; let pending:((value:{code:number;text:string})=>void)|null=null;
      let finished=false;
      const timer=setTimeout(()=>fail(new Error('smtp deadline')),10_000);
      const cleanup=()=>{ clearTimeout(timer); socket.removeAllListeners(); socket.destroy(); };
      const fail=(error:Error)=>{if(finished)return;finished=true;cleanup();reject(error);};
      const succeed=()=>{if(finished)return;finished=true;cleanup();resolve();};
      const onLine=(line:string)=>{
        if (!pending) return;
        const match=/^(\d{3})([ -])(.*)$/.exec(line);
        if(!match)return;
        const code=Number(match[1]);
        if(match[2]==='-') return;
        const callback=pending;pending=null;callback({code,text:match[3]});
      };
      socket.setTimeout(10_000,()=>fail(new Error('smtp timeout')));
      socket.on('error',fail);
      socket.on('data',(chunk)=>{buffer+=chunk.toString('utf8');let at=buffer.indexOf('\n');while(at>=0){onLine(buffer.slice(0,at).replace(/\r$/,''));buffer=buffer.slice(at+1);at=buffer.indexOf('\n');}});
      const expect=(valid:(code:number)=>boolean,command?:string)=>new Promise<void>((ok,no)=>{
        const timeout=setTimeout(()=>no(new Error('smtp response timeout')),10_000);
        pending=({code})=>{clearTimeout(timeout);if(valid(code))ok();else no(new Error('smtp rejected'));};
        if(command)socket.write(`${command}\r\n`);
      });
      const run=async()=>{
        await expect(code=>code===220);
        await expect(code=>code===250,'EHLO clicon.local');
        await expect(code=>code===250,`MAIL FROM:<${from}>`);
        await expect(code=>code===250,`RCPT TO:<${message.recipient}>`);
        await expect(code=>code===354,'DATA');
        const safeBody=body.replace(/[\r\n]/g,' ');
        socket.write(`From: Clicon <${from}>\r\nTo: <${message.recipient}>\r\nSubject: ${subject}\r\nMessage-ID: <${correlation}>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${safeBody}\r\n.\r\n`);
        await expect(code=>code===250);
        socket.write('QUIT\r\n');
        succeed();
      };
      void run().catch(error=>fail(error instanceof Error?error:new Error('smtp failure')));
    });
  }
}
