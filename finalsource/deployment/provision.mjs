// Run only inside the backend container. All invitation material goes to restricted local files.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from 'node:fs';
import { randomUUID, createHmac, generateKeyPairSync } from 'node:crypto';
import { request } from 'node:https';
const require=createRequire('/app/package.json');const mysql=require('mysql2/promise');
const args=process.argv.slice(2);let kind='LIVE_STREAM',participantCount=2;
for(let i=0;i<args.length;i+=2){const key=args[i],value=args[i+1];if(key==='--kind'&&['LIVE_STREAM','VIDEO_CONFERENCE'].includes(value))kind=value;else if(key==='--participants'&&/^(?:[2-9]|[1-5][0-9]|60)$/.test(value??''))participantCount=Number(value);else throw new Error('Invalid local provisioning option');}
const extra=Array.from({length:participantCount-2},()=>randomUUID());
const ca=readFileSync('/run/tls/ca.crt');const secret=process.env.JWT_SECRET;
const db=await mysql.createConnection({host:'database',user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,ssl:{ca,rejectUnauthorized:true},timezone:'Z'});
const sid=randomUUID(),host=randomUUID(),viewer=randomUUID(),stream=randomUUID();const now=new Date();
await db.beginTransaction();try{
 for(const id of [host,viewer,...extra])await db.execute('INSERT INTO principals(id,user_id,created_at) VALUES (?,NULL,?)',[id,now]);
 await db.execute("INSERT INTO sessions(id,kind,status,designated_host_principal_id,host_participant_id,spotlighted_participant_id,version,created_at,ended_at) VALUES (?,?,'LOBBY',?,NULL,NULL,1,?,NULL)",[sid,kind,host,now]);
 if(kind==='LIVE_STREAM')await db.execute("INSERT INTO live_streams(id,session_id,status,version,started_at,ended_at) VALUES (?,?,'READY',1,NULL,NULL)",[stream,sid]);await db.commit();
}catch(e){await db.rollback();throw e;}finally{await db.end();}
const signingKeys=new Map([host,viewer,...extra].map(pid=>[pid,generateKeyPairSync('ed25519')]));
function token(pid){const header=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url');const body=Buffer.from(JSON.stringify({sub:pid,sessionId:sid,cnf:{jwk:signingKeys.get(pid).publicKey.export({format:'jwk'})},iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600})).toString('base64url');return header+'.'+body+'.'+createHmac('sha256',secret).update(header+'.'+body).digest('base64url');}
async function join(pid,name){const jwt=token(pid);const body=JSON.stringify({displayName:name,microphoneEnabled:false,cameraEnabled:false});await new Promise((resolve,reject)=>{const req=request('https://backend:3000/api/v1/sessions/'+sid+'/participants',{method:'POST',ca,headers:{Authorization:'Bearer '+jwt,'Idempotency-Key':randomUUID(),'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},res=>{res.resume();res.on('end',()=>res.statusCode===201?resolve():reject(new Error('Local join unavailable')));});req.on('error',reject);req.end(body);});return {sessionId:sid,accessToken:jwt,stopSigningPrivateKey:signingKeys.get(pid).privateKey.export({format:'der',type:'pkcs8'}).toString('base64')};}
const contexts={host:await join(host,'Local Host'),viewer:await join(viewer,'Local Viewer')};
for(let index=0;index<extra.length;index++)await join(extra[index],'Local Participant '+(index+3));
mkdirSync('/local-out',{recursive:true});
for(const [role,access] of Object.entries(contexts)){
 const document=`<!doctype html><html><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Local ${role} invitation</title></head><body style="background:#11131a;color:#eff0fa;font-family:sans-serif"><button id="open">Open ${role} session</button><script>const provided=${JSON.stringify(access)};document.getElementById('open').onclick=async()=>{const child=window.open('${kind==='VIDEO_CONFERENCE'?'/session':role === 'viewer' ? '/watch' : '/broadcast'}','_blank');if(!child)return;let access;try{const bytes=Uint8Array.from(atob(provided.stopSigningPrivateKey),c=>c.charCodeAt(0));const stopSigningKey=await crypto.subtle.importKey('pkcs8',bytes,{name:'Ed25519'},false,['sign']);bytes.fill(0);access={sessionId:provided.sessionId,accessToken:provided.accessToken,stopSigningKey};}catch{child.close();return;}let count=0;const timer=setInterval(()=>{if(child.closed||++count>40){clearInterval(timer);return;}child.postMessage({type:'100ms-local-access',access},location.origin);},250);};</script></body></html>`;
 writeFileSync('/local-out/'+role+'.html',document,{mode:0o640});chmodSync('/local-out/'+role+'.html',0o640);
}
writeFileSync('/tmp/uc03-contexts.json',JSON.stringify(contexts),{mode:0o600});
writeFileSync('/tmp/uc03-public.json',JSON.stringify({sessionId:sid,streamId:stream,hostPrincipalId:host,viewerPrincipalId:viewer}),{mode:0o600});

writeFileSync('/tmp/uc08-'+kind.toLowerCase()+'-contexts.json',JSON.stringify(contexts),{mode:0o600});
writeFileSync('/tmp/uc08-'+kind.toLowerCase()+'-public.json',JSON.stringify({sessionId:sid,kind,participantCount}),{mode:0o600});
