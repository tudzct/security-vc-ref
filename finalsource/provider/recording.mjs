import { request } from 'node:https';
import { readFileSync, mkdirSync, readdirSync, statSync, writeFileSync, chmodSync, existsSync } from 'node:fs';
import { sign, verify } from 'node:crypto';
const tls={...{minVersion:'TLSv1.2',ciphers:'TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256:TLS_CHACHA20_POLY1305_SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-CHACHA20-POLY1305:ECDHE-ECDSA-CHACHA20-POLY1305'},ca:readFileSync('/run/tls/ca.crt')};
const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const used=new Map();let active=0;const pending=new Map();
function api(host,path,method='GET',body){return new Promise((resolve,reject)=>{
 const data=body?Buffer.from(JSON.stringify(body)):undefined;
 const req=request('https://'+host+path,{...tls,method,timeout:2500,headers:{Authorization:'Bearer '+readFileSync('/run/keys/provider-control.token','utf8').trim(),...(data?{'Content-Type':'application/json','Content-Length':data.length}:{})}},res=>{
  const chunks=[];let size=0;res.on('data',c=>{size+=c.length;if(size>65536)res.destroy(new Error('size'));else chunks.push(c);});res.on('error',reject);res.on('end',()=>{try{if(res.statusCode!==200)throw new Error('unavailable');resolve(JSON.parse(Buffer.concat(chunks)));}catch(e){reject(e);}});
 });req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('timeout')));req.end(data);
});}
async function authoritative(sid,rid){const value=await api('backend:3000',`/api/internal/recording/${sid}/${rid}`);const row=value?.data?.recording;if(value?.success!==true||row?.recordingId!==rid||!Number.isSafeInteger(row.version)||typeof row.status!=='string'||typeof value.data.live!=='boolean')throw new Error('state');return {status:value.data.live?row.status:'STOPPED',version:row.version};}
function folder(rid){return '/recordings/'+rid;}
function segmentBytes(rid,sid){const directory=folder(rid)+`/sessions/${sid}/recordings/${rid}`;if(!existsSync(directory))return 0;let size=0;for(const file of readdirSync(directory).slice(0,1000)){if(!/^segment_[0-9_.-]+\.mp4$/.test(file))continue;const stat=statSync(directory+'/'+file);if(stat.isFile())size+=stat.size;}return size;}
async function configure(sid,rid,enabled){
 const path=`sessions/${sid}/recordings/${rid}`,encoded=encodeURIComponent(path);
 const body={source:'publisher',overridePublisher:false,record:enabled,recordPath:folder(rid)+'/%path/segment_%Y-%m-%d_%H-%M-%S-%f',recordFormat:'fmp4',recordPartDuration:'200ms',recordSegmentDuration:'1s',recordDeleteAfter:'0s'};
 try{await api('media-provider:9997','/v3/config/paths/get/'+encoded);await api('media-provider:9997','/v3/config/paths/patch/'+encoded,'PATCH',body);}catch{await api('media-provider:9997','/v3/config/paths/add/'+encoded,'POST',body);}
}
async function reconcileOne(sid,rid){
 const state=await authoritative(sid,rid);const enabled=['STARTING','RECORDING'].includes(state.status);
 mkdirSync(folder(rid),{recursive:true,mode:0o2770});chmodSync(folder(rid),0o2770);
 const marker=folder(rid)+'/binding.json';writeFileSync(marker,JSON.stringify({sessionId:sid,resourceId:rid}),{mode:0o640});
 await configure(sid,rid,enabled);
 const after=await authoritative(sid,rid);if(enabled&&!['STARTING','RECORDING'].includes(after.status)){await configure(sid,rid,false);return {status:'STOPPED',bytes:segmentBytes(rid,sid),version:after.version};}
 const bytes=segmentBytes(rid,sid);
 return {status:enabled?(bytes>64?'RECORDING':'STARTING'):'STOPPED',bytes,version:after.version};
}
export async function reconcileRecordings(sessionId){
 const dirs=readdirSync('/recordings').filter(x=>uuid.test(x)).slice(0,10000);
 for(const rid of dirs){
  let b;try{b=JSON.parse(readFileSync(folder(rid)+'/binding.json','utf8'));}catch{continue;}
  if(!uuid.test(b.sessionId)||b.resourceId!==rid||(sessionId&&b.sessionId!==sessionId)||pending.has(rid))continue;
  pending.set(rid,true);try{await reconcileOne(b.sessionId,rid);}catch{console.warn(JSON.stringify({event:'recording_provider_reconcile',outcome:'unavailable'}));}finally{pending.delete(rid);}
 }
}
export async function recordingRequest(req,res){
 if(active>=10){res.writeHead(503);res.end();return;}active++;req.setTimeout(5000,()=>req.destroy());
 try{
  const chunks=[];let size=0;for await(const c of req){size+=c.length;if(size>4096)throw new Error('size');chunks.push(c);}const wire=Buffer.concat(chunks),signature=req.headers['x-signature'];
  if(typeof signature!=='string'||!verify(null,wire,readFileSync('/run/keys/backend-sign.pub'),Buffer.from(signature,'base64')))throw new Error('auth');
  console.log(JSON.stringify({event:"recording_provider_authentication",outcome:"accepted",scheme:"ed25519"}));
  const b=JSON.parse(wire);if(Object.keys(b).sort().join(',')!=='at,expectedVersion,nonce,resourceId,sessionId'||!uuid.test(b.sessionId)||!uuid.test(b.resourceId)||!Number.isSafeInteger(b.expectedVersion)||b.expectedVersion<1||typeof b.nonce!=='string'||! /^[0-9a-f]{64}$/.test(b.nonce)||typeof b.at!=='number'||Math.abs(Date.now()-b.at)>5000)throw new Error('schema');
  for(const [key,at]of used)if(at<Date.now()-10000)used.delete(key);if(used.has(b.nonce)||used.size>=10000)throw new Error('replay');used.set(b.nonce,Date.now());
  if(pending.has(b.resourceId))throw new Error('busy');pending.set(b.resourceId,true);
  let observation;try{observation=await reconcileOne(b.sessionId,b.resourceId);}finally{pending.delete(b.resourceId);}
  const result=Buffer.from(JSON.stringify({...b,status:observation.version===b.expectedVersion?observation.status:'STOPPED',bytes:observation.bytes,observedAt:Date.now()}));
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','X-Signature':sign(null,result,readFileSync('/run/keys/adapter-sign.key')).toString('base64')});res.end(result);
 }catch{console.warn(JSON.stringify({event:'recording_provider_authentication',outcome:'rejected'}));res.writeHead(503);res.end();}finally{active--;}
}
