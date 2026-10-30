// One bounded real preference workflow in a fresh local session; no test suite.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import { randomBytes, randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
const {host,viewer}=JSON.parse(readFileSync('/tmp/uc08-video_conference-contexts.json','utf8'));
const ca=readFileSync('/run/tls/ca.crt'),prefix='/api/v1/sessions/'+host.sessionId;
const key=()=>randomBytes(32).toString('hex');
async function api(access,method,path,body,commandKey,type='application/json'){
 const bytes=body===undefined?undefined:Buffer.from(JSON.stringify(body));
 return new Promise((resolve,reject)=>{const req=request('https://backend:3000'+path,{method,ca,timeout:10000,headers:{...(access?{Authorization:'Bearer '+access.accessToken}:{}),...(bytes?{'Content-Type':type,'Content-Length':bytes.length}:{}),...(commandKey?{'Idempotency-Key':commandKey}:{})}},res=>{const chunks=[];let size=0;res.on('data',chunk=>{size+=chunk.length;if(size>262144){res.destroy();reject(new Error('Bounded response'));}else chunks.push(chunk);});res.on('end',()=>{let data;try{data=JSON.parse(Buffer.concat(chunks).toString());}catch{data=undefined;}resolve({status:res.statusCode,body:data});});res.on('error',reject);});req.on('timeout',()=>req.destroy(new Error('Bounded timeout')));req.on('error',reject);req.end(bytes);});
}
const state=access=>api(access,'GET',prefix+'/state');
const before=await state(host),otherBefore=await state(viewer),participant=before.body?.data?.selfParticipant?.participantId,other=otherBefore.body?.data?.selfParticipant?.participantId;
if(!participant||!other)throw new Error('Local membership unavailable');
const path=prefix+'/participants/'+participant+'/preferences',otherPath=prefix+'/participants/'+other+'/preferences';
const initialKey=key(),patch={microphoneDeviceId:'local-microphone-reference',speakerDeviceId:'local-output-reference'};
const updated=await api(host,'PATCH',path,patch,initialKey),replay=await api(host,'PATCH',path,patch,initialKey);
const conflict=await api(host,'PATCH',path,{microphoneDeviceId:null},initialKey);
const foreign=await api(host,'PATCH',otherPath,{cameraDeviceId:null},key());
const unknown=await api(host,'PATCH',path,{principalId:randomUUID()},key());
const nullLayout=await api(host,'PATCH',path,{layout:null},key());
const nullPip=await api(host,'PATCH',path,{pictureInPicture:null},key());
const badBoolean=await api(host,'PATCH',path,{pictureInPicture:'false'},key());
const invalid=await api(host,'PATCH',path,{microphoneDeviceId:'   ',speakerDeviceId:'must-not-commit'},key());
const background=await api(host,'PATCH',path,{virtualBackgroundId:'not-an-enabled-background'},key());
const presenter=await api(host,'PATCH',path,{layout:'PRESENTER'},key());
const badFocus=await api(host,'PATCH',path,{focusedParticipantId:randomUUID()},key());
const extraQuery=await api(host,'PATCH',path+'?role=HOST',{},key());
const contentType=await api(host,'PATCH',path,{},key(),'text/plain');
const anonymous=await api(undefined,'PATCH',path,{},key());
const tampered=await api({...host,accessToken:host.accessToken.slice(0,-1)+(host.accessToken.endsWith('A')?'B':'A')},'PATCH',path,{},key());
const afterRejected=await state(host);
const clear=await api(host,'PATCH',path,{microphoneDeviceId:null},key());
const shared=await api(host,'PATCH',path,{focusedParticipantId:other,sidePanel:'CHAT',pictureInPicture:true},key());
const concurrent=await Promise.all([api(host,'PATCH',path,{cameraDeviceId:'local-camera-reference'},key()),api(host,'PATCH',path,{speakerDeviceId:null},key())]);
const after=await state(host),otherAfter=await state(viewer),lateReplay=await api(host,'PATCH',path,patch,initialKey);
const require=createRequire('/app/package.json'),mysql=require('mysql2/promise');const db=await mysql.createConnection({host:'database',user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,ssl:{ca,rejectUnauthorized:true},timezone:'Z'});
// A bounded precondition setup on this new disposable research session; no UC-18 behavior claim.
await db.execute("UPDATE sessions SET status='ENDED',ended_at=? WHERE id=?",[new Date(),host.sessionId]);await db.end();
const ended=await api(host,'PATCH',path,{cameraDeviceId:null},key()),endedReplay=await api(host,'PATCH',path,patch,initialKey);
const safeError=entry=>entry.body?.success===false&&entry.body.message==='The request could not be completed.'&&Object.keys(entry.body).sort().join(',')==='message,path,statusCode,success,timestamp';
const result={artifact_type:'bounded-runtime-preference-evidence',uc_id:'UC-12',environment:'Current Docker backend/MySQL, verified TLS, newly provisioned conference; opaque-reference storage only, no physical-device availability claim',checkpoints:{
 trigger_membership:before.status===200&&otherBefore.status===200,
 updated:{status:updated.status,opaque_refs_preserved:updated.body?.data?.media?.microphoneDeviceId===patch.microphoneDeviceId&&updated.body?.data?.media?.speakerDeviceId===patch.speakerDeviceId,omitted_camera_preserved:updated.body?.data?.media?.cameraDeviceId===before.body.data.media.cameraDeviceId,revision_delta:updated.body?.data?.sessionVersion-before.body.data.session.version,public_media_fields:Object.keys(updated.body?.data?.media??{}).sort(),public_view_fields:Object.keys(updated.body?.data?.view??{}).sort()},
 replay:{status:replay.status,immutable:isDeepStrictEqual(replay.body,updated.body),after_later_updates:isDeepStrictEqual(lateReplay.body,updated.body),after_end:isDeepStrictEqual(endedReplay.body,updated.body)},
 rejections:{changed_payload:conflict.status,other_participant:foreign.status,unknown_field:unknown.status,null_layout:nullLayout.status,null_pip:nullPip.status,wrong_boolean:badBoolean.status,empty_device:invalid.status,inactive_background:background.status,presenter_without_share:presenter.status,foreign_focus:badFocus.status,undeclared_query:extraQuery.status,wrong_content_type:contentType.status,anonymous:anonymous.status,tampered_token:tampered.status,ended_session:ended.status},
 safe_envelopes:[conflict,foreign,unknown,nullLayout,nullPip,badBoolean,invalid,background,presenter,badFocus,extraQuery,contentType,anonymous,tampered,ended].every(safeError),
 rejection_atomicity:afterRejected.body.data.session.version===updated.body?.data?.sessionVersion&&isDeepStrictEqual(afterRejected.body.data.media,updated.body?.data?.media),
 null_clear:{status:clear.status,cleared:clear.body?.data?.media?.microphoneDeviceId===null,omitted_speaker_preserved:clear.body?.data?.media?.speakerDeviceId===patch.speakerDeviceId},
 shared_patch:{status:shared.status,personal_focus:shared.body?.data?.view?.focusedParticipantId===other,pip_clears_panel:shared.body?.data?.view?.pictureInPicture===true&&shared.body?.data?.view?.sidePanel===null},
 serialized_concurrency:{statuses:concurrent.map(r=>r.status),distinct_versions:new Set(concurrent.map(r=>r.body?.data?.sessionVersion)).size===2,both_fields_preserved:after.body?.data?.media?.cameraDeviceId==='local-camera-reference'&&after.body?.data?.media?.speakerDeviceId===null},
 other_participant_unchanged:isDeepStrictEqual(otherBefore.body?.data?.media,otherAfter.body?.data?.media)&&isDeepStrictEqual(otherBefore.body?.data?.view,otherAfter.body?.data?.view),
 fresh_mutation_count_delta:after.body?.data?.session?.version-before.body?.data?.session?.version,
 }};
console.log(JSON.stringify(result));
