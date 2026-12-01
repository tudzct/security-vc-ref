import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, Socket } from 'node:net';

export interface VerificationEmail { recipient:string; code:string; registrationId:string; codeVersion:number; expiresAt:Date }
export abstract class VerificationEmailService { abstract send(message: VerificationEmail): Promise<void> }

@Injectable()
export class MailpitVerificationEmailService implements VerificationEmailService {
  constructor(private readonly config: ConfigService) {}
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
