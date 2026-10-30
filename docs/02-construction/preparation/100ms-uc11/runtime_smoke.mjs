// One bounded real execution in a freshly provisioned research session; no test suite.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { request } from 'node:https';
import { randomBytes, createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
const kind = process.argv[2];
const contexts = JSON.parse(readFileSync('/tmp/uc08-' + kind.toLowerCase() + '-contexts.json', 'utf8'));
const { host, viewer } = contexts, sid = host.sessionId, ca = readFileSync('/run/tls/ca.crt');
writeFileSync('/tmp/uc11-' + kind.toLowerCase() + '-contexts.json', JSON.stringify(contexts), { mode: 0o600 });
const require = createRequire('/app/package.json'), mysql = require('mysql2/promise');
const db = await mysql.createConnection({ host: 'database', user: process.env.DB_USERNAME, password: process.env.DB_PASSWORD, database: process.env.DB_DATABASE, ssl: { ca, rejectUnauthorized: true }, timezone: 'Z' });
const prefix = '/api/v1/sessions/' + sid, adapter = '/api/adapters/content/sessions/' + sid + '/sources';
const nonce = () => randomBytes(32).toString('hex');
async function api(access, method, path, body, key, type = 'application/json') {
  const bytes = body === undefined ? undefined : Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
  return new Promise((resolve, reject) => {
    const req = request('https://backend:3000' + path, { method, ca, timeout: 15000, headers: { ...(access ? { Authorization: 'Bearer ' + access.accessToken } : {}), ...(bytes ? { 'Content-Type': type, 'Content-Length': bytes.length } : {}), ...(key ? { 'Idempotency-Key': key } : {}) } }, res => {
      const chunks = []; let size = 0;
      res.on('data', chunk => { size += chunk.length; if (size > 12 * 1024 * 1024) { res.destroy(); reject(new Error('Bounded response size')); } else chunks.push(chunk); });
      res.on('error', reject); res.on('end', () => { const raw = Buffer.concat(chunks); let envelope; if (res.headers['content-type']?.includes('application/json')) envelope = JSON.parse(raw); resolve({ status: res.statusCode, raw, envelope, contentType: res.headers['content-type'] }); });
    });req.on('timeout', () => req.destroy(new Error('Bounded timeout')));req.on('error', reject);req.end(bytes);
  });
}
// A real one-page nonsensitive presentation, with correct PDF object offsets/xref.
const objects = ['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
const drawing = 'BT /F1 28 Tf 72 700 Td (UC-11 Local Presentation) Tj 0 -50 Td /F1 16 Tf (Real PDF content shared through the private adapter.) Tj ET\n';objects.push('<< /Length ' + Buffer.byteLength(drawing) + ' >>\nstream\n' + drawing + 'endstream');
let pdf = '%PDF-1.7\n', offsets = [0];for (const [i, object] of objects.entries()) { offsets.push(Buffer.byteLength(pdf)); pdf += `${i+1} 0 obj\n${object}\nendobj\n`; }
const xref = Buffer.byteLength(pdf);pdf += `xref\n0 ${objects.length+1}\n0000000000 65535 f \n` + offsets.slice(1).map(x => String(x).padStart(10,'0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
const bytes = Buffer.from(pdf);writeFileSync('/tmp/uc11-presentation.pdf',bytes,{mode:0o600});
const results = { artifact_type: 'bounded-uc-runtime-evidence', uc_id: 'UC-11', kind, source_bytes_sha256: createHash('sha256').update(bytes).digest('hex') };
const before = await api(host, 'GET', prefix + '/state');
const selected = await api(host, 'POST', adapter, bytes, undefined, 'application/pdf');
const ref = selected.envelope?.data?.sourceReference;
const beforeActive = ref ? await api(viewer, 'GET', adapter + '/' + ref) : undefined;
const key = nonce(), command = { action: 'START', kind: 'PDF', sourceReference: ref };
const start = await api(host, 'POST', prefix + '/content-share/commands', command, key);
const share = start.envelope?.data?.share;
results.pdf = { register: selected.status, unavailableBeforeActive: beforeActive?.status, start: start.status, publicFields: Object.keys(share ?? {}).sort() };
if (start.status !== 200) { console.log(JSON.stringify({ ...results, failure: start.envelope })); await db.end(); process.exit(1); }
const read = await api(viewer, 'GET', adapter + '/' + ref);
const state = await api(viewer, 'GET', prefix + '/state');
const replay = await api(host, 'POST', prefix + '/content-share/commands', command, key);
const conflict = await api(host, 'POST', prefix + '/content-share/commands', { ...command, kind: 'SCREEN' }, key);
const competingSource = await api(viewer, 'POST', adapter, { kind: 'SCREEN' });
const competing = await api(viewer, 'POST', prefix + '/content-share/commands', { action: 'START', kind: 'SCREEN', sourceReference: competingSource.envelope?.data?.sourceReference }, nonce());
const foreignStop = await api(viewer, 'POST', prefix + '/content-share/commands', { action: 'STOP', expectedVersion: share.version }, nonce());
const stop = await api(host, 'POST', prefix + '/content-share/commands', { action: 'STOP', expectedVersion: share.version }, nonce());
const stale = await api(host, 'POST', prefix + '/content-share/commands', { action: 'STOP', expectedVersion: share.version }, nonce());
const stoppedBytes = await api(viewer, 'GET', adapter + '/' + ref);
const replayAfterStop = await api(host, 'POST', prefix + '/content-share/commands', command, key);
const malformed = await api(host, 'POST', prefix + '/content-share/commands', { action: 'START', principalId: 'client-actor' }, nonce());
const anonymous = await api(undefined, 'POST', prefix + '/content-share/commands', command, nonce());
const invalidPdf = await api(host, 'POST', adapter, Buffer.from('not a PDF'), undefined, 'application/pdf');
const wrongScope = await api(host, 'GET', '/api/adapters/content/sessions/11111111-1111-4111-8111-111111111111/sources/' + ref);
const after = await api(host, 'GET', prefix + '/state');
// Host can stop another member's PDF share in a conference. Live VIEWER must be denied START.
let hostStopsOther;
if (kind === 'VIDEO_CONFERENCE') {
  const pick = await api(viewer, 'POST', adapter, bytes, undefined, 'application/pdf');
  const opened = await api(viewer, 'POST', prefix + '/content-share/commands', { action: 'START', kind: 'PDF', sourceReference: pick.envelope?.data?.sourceReference }, nonce());
  const closed = await api(host, 'POST', prefix + '/content-share/commands', { action: 'STOP', expectedVersion: opened.envelope?.data?.share?.version }, nonce());
  hostStopsOther = { start: opened.status, stop: closed.status, sameOwner: opened.envelope?.data?.share?.ownerParticipantId !== share.ownerParticipantId };
}
const [rows] = await db.execute('SELECT status,version FROM content_shares WHERE id=?',[share.shareId]);
await db.end();
results.pdf = { ...results.pdf, retrieved: read.status, exactBytes: read.raw.equals(bytes), stateMatches: state.envelope?.data?.share?.shareId === share.shareId, stoppedRead: stoppedBytes.status };
Object.assign(results, { replay: { status: replay.status, immutable: isDeepStrictEqual(replay.envelope,start.envelope), afterStopImmutable: isDeepStrictEqual(replayAfterStop.envelope,start.envelope) }, conflict: conflict.status, oneActiveShare: competing.status, foreignStop: foreignStop.status, stop: { status: stop.status, returnedStopped: stop.envelope?.data?.share?.status==='STOPPED', persistedStatus: rows[0]?.status, persistedVersion: rows[0]?.version, stale: stale.status }, revisionDelta: after.envelope?.data?.session?.version-before.envelope?.data?.session?.version, malformed: malformed.status, anonymous: anonymous.status, invalidPdf: invalidPdf.status, foreignSourceRead: wrongScope.status, hostStopsOther });
console.log(JSON.stringify(results));
