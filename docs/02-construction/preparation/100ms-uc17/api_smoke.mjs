// Bounded observation of the approved UC-17 API flow; credentials stay in the backend container.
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
const out = { artifact_type: 'uc17-api-runtime', checkpoints: {} };
let db;
try {
  db = await mysql.createConnection({ host: 'database', user: process.env.DB_USERNAME, password: process.env.DB_PASSWORD, database: process.env.DB_DATABASE, ssl: { ca, rejectUnauthorized: true }, timezone: 'Z' });
  let s = await state(host), version = s.session.version;
  const body = { kind: 'LEAVE', expectedVersion: version };
  const results = await Promise.all([command(undefined, body), command(host, body), command(viewer, { ...body, expectedVersion: version - 1 }), command(viewer, { ...body, participantId: randomUUID() }), command(viewer, { ...body, kind: 'END' }), command(viewer, body, key(), '/api/v1/sessions/' + randomUUID() + '/departure-commands')]);
  out.checkpoints.authentication_rejected = results[0].status === 401;
  out.checkpoints.host_rejected = results[1].status === 403;
  out.checkpoints.stale_version_rejected = results[2].status === 409;
  out.checkpoints.unknown_owner_field_rejected = results[3].status === 400;
  out.checkpoints.end_not_dispatched = results[4].status === 422;
  out.checkpoints.cross_session_rejected = results[5].status === 403;
  const afterReject = await state(host); out.checkpoints.rejection_preserves_version = afterReject.session.version === version;
  const intent = key(), left = await command(viewer, body, intent), repeat = await command(viewer, body, intent), changed = await command(viewer, { ...body, expectedVersion: version + 1 }, intent);
  out.checkpoints.departure_200 = left.status === 200;
  out.checkpoints.left_representation = left.body?.data?.participant.status === 'LEFT' && left.body.data.participant.microphoneEnabled === false && left.body.data.participant.cameraEnabled === false && !!left.body.data.participant.leftAt;
  out.checkpoints.session_remains_live = left.body?.data?.session.status === 'LIVE';
  out.checkpoints.one_session_revision = left.body?.data?.session.version === version + 1;
  out.checkpoints.replay_after_left_immutable = isDeepStrictEqual(left, repeat);
  out.checkpoints.changed_intent_conflict = changed.status === 409;
  const readAfter = await api(viewer, 'GET', base + '/state'); out.checkpoints.departed_read_denied = readAfter.status === 403;
  const other = await state(host); out.checkpoints.other_participant_still_joined = other.selfParticipant.status === 'JOINED' && other.session.status === 'LIVE';
  const [rows] = await db.execute('SELECT COUNT(*) AS n FROM departures WHERE session_id = ? AND participant_id = ?', [host.sessionId, left.body?.data?.participant.participantId]);
  out.checkpoints.one_persisted_departure = Number(rows[0].n) === 1;
  out.checkpoints.safe_error_envelopes = results.every(r => r.body?.success === false && r.body?.message === 'The request could not be completed.' && r.body?.statusCode === r.status && !/stack|sql|accessToken|Bearer/.test(JSON.stringify(r.body)));
  out.observed_statuses = results.map(r => r.status); out.status = Object.values(out.checkpoints).every(Boolean) ? 'pass' : 'incomplete';
} catch { out.status = 'incomplete'; out.error = 'Bounded departure runtime observation could not finish.'; }
finally { await db?.end(); }
console.log(JSON.stringify(out));
