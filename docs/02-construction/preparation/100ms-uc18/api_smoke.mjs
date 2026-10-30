// Bounded observation of the approved UC-18 API flow; credentials stay in the backend container.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import { randomBytes, randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
const require = createRequire('/app/package.json'), mysql = require('mysql2/promise');
const ca = readFileSync('/run/tls/ca.crt'), { host, viewer } = JSON.parse(readFileSync('/tmp/uc08-video_conference-contexts.json'));
const base = '/api/v1/sessions/' + host.sessionId, key = () => randomBytes(32).toString('hex');
function api(access, method, path, body, intent) {
  const bytes = body === undefined ? undefined : Buffer.from(JSON.stringify(body));
  return new Promise((resolve, reject) => {
    const req = request('https://backend:3000' + path, { method, ca, timeout: 10000, headers: { ...(access ? { Authorization: 'Bearer ' + access.accessToken } : {}), ...(bytes ? { 'Content-Type': 'application/json', 'Content-Length': bytes.length } : {}), ...(intent ? { 'Idempotency-Key': intent } : {}) } }, res => {
      const chunks = []; let size = 0; res.on('data', chunk => { if ((size += chunk.length) > 262144) res.destroy(); else chunks.push(chunk); });
      res.on('end', () => { let body; try { body = JSON.parse(Buffer.concat(chunks)); } catch {} resolve({ status: res.statusCode, body }); });
    }); req.on('error', reject); req.on('timeout', () => req.destroy(new Error('timeout'))); req.end(bytes);
  });
}
const state = async a => (await api(a, 'GET', base + '/state')).body.data;
const command = (a, body, intent = key(), path = base + '/departure-commands') => api(a, 'POST', path, body, intent);
const out = { artifact_type: 'uc18-api-runtime', checkpoints: {} };
let db;
try {
 db = await mysql.createConnection({ host: 'database', user: process.env.DB_USERNAME, password: process.env.DB_PASSWORD, database: process.env.DB_DATABASE, ssl: { ca, rejectUnauthorized: true }, timezone: 'Z' });
 const before=await state(host), version=before.session.version, body={kind:'END',expectedVersion:version};
 const rejected=await Promise.all([command(undefined,body),command(viewer,body),command(host,{...body,expectedVersion:version-1}),command(host,{...body,participantId:randomUUID()}),command(host,body,key(),'/api/v1/sessions/'+randomUUID()+'/departure-commands')]);
 Object.assign(out.checkpoints,{authentication_rejected:rejected[0].status===401,nonhost_rejected:rejected[1].status===403,stale_version_rejected:rejected[2].status===409,owner_field_rejected:rejected[3].status===400,cross_session_rejected:rejected[4].status===403,rejections_preserve_version:(await state(host)).session.version===version});
 const intent=key(), ended=await command(host,body,intent), replay=await command(host,body,intent), changed=await command(host,{...body,kind:'LEAVE'},intent);
 Object.assign(out.checkpoints,{end_200:ended.status===200,ended_payload:ended.body?.data?.session.status==='ENDED'&&!!ended.body.data.session.endedAt,host_left:ended.body?.data?.participant.status==='LEFT'&&ended.body.data.participant.role==='HOST',session_increment_once:ended.body?.data?.session.version===version+1,immutable_replay:isDeepStrictEqual(ended,replay),changed_dispatch_conflict:changed.status===409});
 const hostAfter=await state(host),viewerAfter=await state(viewer);
 out.checkpoints.own_ended_state_readable=hostAfter.session.status==='ENDED'&&viewerAfter.session.status==='ENDED'&&hostAfter.selfParticipant.status==='LEFT'&&viewerAfter.selfParticipant.status==='LEFT';
 const [members]=await db.execute('SELECT status,version,microphone_enabled,camera_enabled,left_at FROM participants WHERE session_id=?',[host.sessionId]);
 out.checkpoints.all_members_left_devices_off=members.length===2&&members.every(p=>p.status==='LEFT'&&!p.microphone_enabled&&!p.camera_enabled&&p.left_at!==null);
 const [departures]=await db.execute('SELECT kind FROM departures WHERE session_id=?',[host.sessionId]);out.checkpoints.one_END_departure=departures.length===1&&departures[0].kind==='END';
 out.checkpoints.safe_error_envelopes=rejected.every(r=>r.body?.success===false&&r.body?.statusCode===r.status&&r.body?.message==='The request could not be completed.'&&!/stack|sql|accessToken|Bearer/.test(JSON.stringify(r.body)));
 out.status=Object.values(out.checkpoints).every(Boolean)?'pass':'incomplete';out.observed_statuses=rejected.map(r=>r.status);
}catch{out.status='incomplete';out.error='Bounded END API observation did not complete.';}finally{await db?.end();}
console.log(JSON.stringify(out));
