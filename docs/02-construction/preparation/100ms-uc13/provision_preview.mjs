// Research-local runtime provisioning only; run inside the current backend container.
import { createRequire } from 'node:module';
import { randomUUID, createHmac } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const require=createRequire('/app/package.json'),mysql=require('mysql2/promise');
const db=await mysql.createConnection({host:'database',user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,ssl:{ca:readFileSync('/run/tls/ca.crt'),rejectUnauthorized:true},timezone:'Z'});
const sessionId=randomUUID(),principalId=randomUUID(),now=new Date();
await db.beginTransaction();
try{await db.execute('INSERT INTO principals(id,user_id,created_at) VALUES (?,NULL,?)',[principalId,now]);await db.execute("INSERT INTO sessions(id,kind,status,designated_host_principal_id,host_participant_id,spotlighted_participant_id,version,created_at,ended_at) VALUES (?,'VIDEO_CONFERENCE','LOBBY',?,NULL,NULL,1,?,NULL)",[sessionId,principalId,now]);await db.commit();}catch(e){await db.rollback();throw e;}finally{await db.end();}
const h=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),p=Buffer.from(JSON.stringify({sub:principalId,sessionId,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600})).toString('base64url');
const access={sessionId,accessToken:h+'.'+p+'.'+createHmac('sha256',process.env.JWT_SECRET).update(h+'.'+p).digest('base64url')};
const html=`<!doctype html><html><meta name="referrer" content="no-referrer"><title>Local background preview invitation</title><button id="open">Open local background preview</button><script>const access=${JSON.stringify(access)};document.getElementById('open').onclick=()=>{const child=window.open('/preview?role=HOST','_blank');let n=0;const timer=setInterval(()=>{if(child.closed||++n>40){clearInterval(timer);return;}child.postMessage({type:'100ms-local-access',access},location.origin);},250);};</script></html>`;
writeFileSync('/local-out/uc13-preview.html',html,{mode:0o640});
writeFileSync('/tmp/uc13-preview-context.json',JSON.stringify(access),{mode:0o600});
console.log(JSON.stringify({provisioned:true,kind:'VIDEO_CONFERENCE',membership:'not-yet-joined',credentials_logged:false}));
