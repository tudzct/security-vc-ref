import { recordingRequest, reconcileRecordings } from './recording.mjs';
const tlsPolicy={minVersion:'TLSv1.2',ciphers:'TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256:TLS_CHACHA20_POLY1305_SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-CHACHA20-POLY1305:ECDHE-ECDSA-CHACHA20-POLY1305'};
import { createServer, request } from 'node:https';
import { readFileSync } from 'node:fs';
import { sign, verify } from 'node:crypto';
const ca=readFileSync('/run/tls/ca.crt');
const used=new Map();let active=0;
function pathState(path){return new Promise((resolve,reject)=>{
 const req=request('https://media-provider:9997/v3/paths/get/'+encodeURIComponent(path),{...tlsPolicy,ca,timeout:2000,headers:{Authorization:'Bearer '+readFileSync('/run/keys/provider-control.token','utf8').trim()}},res=>{
  const chunks=[];let size=0;res.on('data',c=>{size+=c.length;if(size>32768){res.destroy();reject(new Error('size'));}else chunks.push(c);});res.on('error',reject);res.on('end',()=>{
   if(res.statusCode===404){resolve({available:false,inboundBytes:0});return;}
   try{if(res.statusCode!==200)throw new Error('provider');const p=JSON.parse(Buffer.concat(chunks));if(p.name!==path||!Number.isSafeInteger(p.inboundBytes)||p.inboundBytes<0)throw new Error('schema');resolve({available:p.available===true&&p.online===true&&p.source?.type==='webRTCSession'&&Array.isArray(p.tracks2)&&p.tracks2.length>0,inboundBytes:p.inboundBytes});}catch(e){reject(e);}
  });
 });req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('timeout')));req.end();
});}

function control(method,path){return new Promise((resolve,reject)=>{
 const req=request('https://media-provider:9997'+path,{...tlsPolicy,method,ca,timeout:2000,headers:{Authorization:'Bearer '+readFileSync('/run/keys/provider-control.token','utf8').trim()}},res=>{
  const chunks=[];let size=0;res.on('data',c=>{size+=c.length;if(size>262144){res.destroy();reject(new Error('size'));}else chunks.push(c);});res.on('error',reject);res.on('end',()=>{try{if(res.statusCode===404&&(method==='POST'||(method==='GET'&&path.startsWith('/v3/webrtc/sessions/get/')))){resolve(null);return;}if(res.statusCode!==200)throw new Error('provider');resolve(JSON.parse(Buffer.concat(chunks)));}catch(e){reject(e);}});
 });req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('timeout')));req.end();
});}
async function matchingSessions(b,terminal=false){
 const found=[];let pages=1;
 for(let page=0;page<pages;page++){
  const list=await control('GET',`/v3/webrtc/sessions/list?page=${page}&itemsPerPage=100`);
  if(!list||!Array.isArray(list.items)||list.items.length>100||!Number.isSafeInteger(list.pageCount)||list.pageCount<0||list.pageCount>20)throw new Error('schema');pages=list.pageCount;
  for(const item of list.items){
   if(typeof item?.path!=='string'||typeof item.id!=='string'||! /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(item.id))throw new Error('schema');
   if(terminal){if(item.path.startsWith(`sessions/${b.sessionId}/`))found.push({id:item.id,path:item.path});continue;}
   const match=new RegExp('^sessions/'+b.sessionId+'/starts/([1-9][0-9]*)$').exec(item.path);
   if(b.path.includes('/shares/') ? item.path===b.path : item.path.startsWith('sessions/'+b.sessionId+'/shares/')){found.push({id:item.id,path:item.path});continue;}
   if(!b.path.includes('/shares/')&&match&&Number.isSafeInteger(Number(match[1]))&&Number(match[1])<b.expectedVersion)found.push({id:item.id,path:item.path});
  }
 }
 return found;
}
async function endedSession(b){
 const result=await new Promise((resolve,reject)=>{
  const req=request(`https://backend:3000/api/internal/recording/ended/${b.sessionId}`,{...tlsPolicy,ca,timeout:2000,headers:{Authorization:'Bearer '+readFileSync('/run/keys/provider-control.token','utf8').trim()}},res=>{
   const chunks=[];let size=0;res.on('data',c=>{size+=c.length;if(size>8192)res.destroy(new Error('size'));else chunks.push(c);});res.on('error',reject);res.on('end',()=>{try{if(res.statusCode!==200)throw new Error('state');resolve(JSON.parse(Buffer.concat(chunks)));}catch(e){reject(e);}});
  });req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('timeout')));req.end();
 });
 const row=result?.data?.session;if(result?.success!==true||row?.sessionId!==b.sessionId||row?.status!=='ENDED'||row?.version!==b.expectedVersion||b.resourceId!==b.sessionId)throw new Error('binding');
}
async function stopMedia(b,terminal=false){
 if(terminal){await endedSession(b);await reconcileRecordings(b.sessionId);}

 for(const item of await matchingSessions(b,terminal)){
  // Reinspect immutable connection identity/path immediately before kick.
  if(terminal)await endedSession(b);
  const current=await control('GET','/v3/webrtc/sessions/get/'+encodeURIComponent(item.id));
  if(current===null)continue;
  if(current.id!==item.id||current.path!==item.path)throw new Error('binding');
  await control('POST','/v3/webrtc/sessions/kick/'+encodeURIComponent(item.id));
 }
 if((await matchingSessions(b,terminal)).length)return false;
 await new Promise(resolve=>setTimeout(resolve,200));
 return (await matchingSessions(b,terminal)).length===0;
}
createServer({...tlsPolicy,key:readFileSync('/run/tls/provider-adapter.key'),cert:readFileSync('/run/tls/provider-adapter.crt')},async(req,res)=>{
 if(req.method==='POST'&&req.url==='/recording'){await recordingRequest(req,res);return;}
 if(req.method==='GET'&&req.url==='/health'){res.writeHead(200);res.end('ok');return;}
 if(req.method!=='POST'||!['/observe','/stop','/stop-share','/end-session'].includes(req.url)||active>=10){res.writeHead(503);res.end();return;}
 active++;const chunks=[];let size=0;req.setTimeout(3000,()=>req.destroy());
 try{
  for await(const c of req){size+=c.length;if(size>8192)throw new Error('size');chunks.push(c);}
  const bytes=Buffer.concat(chunks);const sig=req.headers['x-signature'];if(typeof sig!=='string'||!verify(null,bytes,readFileSync('/run/keys/backend-sign.pub'),Buffer.from(sig,'base64')))throw new Error('signature');
  const b=JSON.parse(bytes);const keys=['jobId','sessionId','resourceId','expectedVersion','path','nonce','at'];const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  if(!b||Object.keys(b).length!==keys.length||keys.some(k=>!(k in b))||![b.jobId,b.sessionId,b.resourceId].every(v=>typeof v==='string'&&uuid.test(v))||!Number.isSafeInteger(b.expectedVersion)||b.expectedVersion<1||(req.url==='/stop-share'?!new RegExp('^sessions/'+b.sessionId+'/shares/'+b.resourceId+'/[0-9a-f]{64}$').test(b.path):b.path!==((req.url==='/stop'||req.url==='/end-session')?`sessions/${b.sessionId}`:`sessions/${b.sessionId}/starts/${b.expectedVersion}`))||typeof b.nonce!=='string'||! /^[0-9a-f]{64}$/.test(b.nonce)||typeof b.at!=='number'||Math.abs(Date.now()-b.at)>5000)throw new Error('schema');
  for(const [k,t]of used)if(t<Date.now()-10000)used.delete(k);if(used.has(b.nonce)||used.size>=10000)throw new Error('replay');used.set(b.nonce,Date.now());
  console.log(JSON.stringify({event:'provider_message_authentication',outcome:'accepted',scheme:'ed25519'}));
  let state;if(req.url==='/stop'||req.url==='/stop-share'||req.url==='/end-session'){state={stopped:await stopMedia(b,req.url==='/end-session')};}else{try{state=await pathState(b.path);}catch{state={available:false,inboundBytes:0};}}
  const result=Buffer.from(JSON.stringify({...b,...state,observedAt:Date.now()}));res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','X-Signature':sign(null,result,readFileSync('/run/keys/adapter-sign.key')).toString('base64')});res.end(result);
 }catch{console.warn(JSON.stringify({event:'provider_message_authentication',outcome:'rejected',scheme:'ed25519'}));res.writeHead(403);res.end();}finally{active--;}
}).listen(9443,'0.0.0.0');

let reconciling=false;setInterval(()=>{if(reconciling)return;reconciling=true;void reconcileRecordings().catch(()=>console.warn(JSON.stringify({event:"recording_reconcile_unavailable"}))).finally(()=>{reconciling=false;});},1000);
