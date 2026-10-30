// Bounded live UC-10 execution evidence in an isolated research-provisioned session.
// Run inside rebuilt backend; token material stays in its restricted local context file.
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
import { readFileSync } from 'node:fs';
import { randomBytes, createHash } from 'node:crypto';
import { request } from 'node:https';
const require=createRequire('/app/package.json'), mysql=require('mysql2/promise');
const kind=process.argv[2];const contexts=JSON.parse(readFileSync('/tmp/uc08-'+kind.toLowerCase()+'-contexts.json','utf8'));const {host,viewer}=contexts, sid=host.sessionId;const ca=readFileSync('/run/tls/ca.crt');
const db=await mysql.createConnection({host:'database',user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,ssl:{ca,rejectUnauthorized:true},timezone:'Z'});
async function api(access,method,path,body,key,authenticated=true){return new Promise((resolve,reject)=>{const headers={Accept:'application/json',...(authenticated?{Authorization:'Bearer '+access.accessToken}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...(key?{'Idempotency-Key':key}:{})};const req=request('https://backend:3000/api/v1/sessions/'+path,{method,ca,headers,timeout:10000},res=>{let text='';res.on('data',chunk=>text+=chunk);res.on('end',()=>{try{resolve({status:res.statusCode,envelope:JSON.parse(text)});}catch{reject(new Error('Unexpected non-JSON response'));}});});req.on('timeout',()=>req.destroy(new Error('Bounded request timeout')));req.on('error',reject);req.end(body);});}
async function snapshot(){const [r]=await db.execute('SELECT version,(SELECT COUNT(*) FROM reaction_events WHERE session_id=?) eventCount,(SELECT COUNT(*) FROM participants WHERE session_id=?) participantCount,(SELECT SUM(version) FROM participants WHERE session_id=?) participantVersionSum,(SELECT COUNT(*) FROM stage_requests WHERE session_id=?) stageCount FROM sessions WHERE id=?',[sid,sid,sid,sid,sid]);return r[0];}
const before=await snapshot(),records=[];const values=['LIKE','CLAP','HEART','CELEBRATE','HAND','SURPRISE'];let first,key;
for(const value of values){const k=randomBytes(32).toString('hex');const created=await api(host,'POST',sid+'/reactions',JSON.stringify(value),k);records.push({reaction:value,status:created.status,exactEnum:created.envelope?.data?.reaction?.reaction===value,publicFields:Object.keys(created.envelope?.data?.reaction??{}).sort(),sequence:created.envelope?.data?.reaction?.sequence});if(value==='LIKE'){first=created;key=k;}}
const replay=await api(host,'POST',sid+'/reactions',JSON.stringify('LIKE'),key), conflict=await api(host,'POST',sid+'/reactions',JSON.stringify('HEART'),key);
const state=await api(viewer,'GET',sid+'/state');const cursor=state.envelope?.data?.nextReactionCursor;const empty=await api(viewer,'GET',sid+'/state?reactionCursor='+encodeURIComponent(cursor));
const invalid=await api(host,'POST',sid+'/reactions',JSON.stringify({reaction:'LIKE'}),randomBytes(32).toString('hex'));
const anonymous=await api(host,'POST',sid+'/reactions',JSON.stringify('LIKE'),randomBytes(32).toString('hex'),false);
const scope=await api(host,'POST','11111111-1111-4111-8111-111111111111/reactions',JSON.stringify('LIKE'),randomBytes(32).toString('hex'));
const invalidCursor=await api(viewer,'GET',sid+'/state?reactionCursor=invalid');
const after=await snapshot();
// Exercise documented replay after session end using only this isolated provisioned research session.
await db.execute("UPDATE sessions SET status='ENDED',ended_at=UTC_TIMESTAMP(3) WHERE id=?",[sid]);
const lateReplay=await api(host,'POST',sid+'/reactions',JSON.stringify('LIKE'),key), ended=await api(host,'POST',sid+'/reactions',JSON.stringify('LIKE'),randomBytes(32).toString('hex'));
await db.end();
const safeError=r=>r.envelope?.success===false&&r.envelope?.message==='The request could not be completed.'&&!JSON.stringify(r.envelope).match(/stack|QueryFailed|SELECT |INSERT /);
const evidence={kind,created:records,replay:{status:replay.status,exactOriginal:isDeepStrictEqual(replay.envelope,first.envelope)},conflict:{status:conflict.status,safe:safeError(conflict)},poll:{status:state.status,eventCount:state.envelope?.data?.reactions?.length,values:state.envelope?.data?.reactions?.map(r=>r.reaction),emptyNextCount:empty.envelope?.data?.reactions?.length,highWaterRetained:empty.envelope?.data?.nextReactionCursor===cursor},rejections:{objectBody:{status:invalid.status,safe:safeError(invalid)},anonymous:{status:anonymous.status,safe:safeError(anonymous)},crossSession:{status:scope.status,safe:safeError(scope)},invalidCursor:{status:invalidCursor.status,safe:safeError(invalidCursor)},freshAfterEnd:{status:ended.status,safe:safeError(ended)}},replayAfterEnd:{status:lateReplay.status,exactOriginal:isDeepStrictEqual(lateReplay.envelope,first.envelope)},persistence:{eventDelta:after.eventCount-before.eventCount,versionDelta:after.version-before.version,participantCountUnchanged:after.participantCount===before.participantCount,participantVersionsUnchanged:after.participantVersionSum===before.participantVersionSum,stageRequestsUnchanged:after.stageCount===before.stageCount},equality_method:'Recursive JSON value equality; MySQL JSON key order is not a domain value.',scope:'Real HTTPS POST/state and MySQL persisted evidence; no provider/media success is inferred.'};
console.log(JSON.stringify(evidence));
