// Real local live-stream media precondition, then bounded UC-17 stage/pending departure observations.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire('/Users/hahoangloc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const out = { artifact_type: 'uc17-live-runtime', media_boundary: 'Actual display capture of the research application tab published over authenticated WHIP. LIVE is observed through the existing real provider worker, never assigned or simulated.', checkpoints: {} };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--auto-select-tab-capture-source-by-title=Security vibe coding', '--auto-accept-this-tab-capture', '--enable-usermedia-screen-capturing'] });
let viewer, stage = 'invitation';
try {
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 982 } });
  await ctx.addInitScript(() => { window.addEventListener('message', e => { if (e.origin === location.origin && e.data?.type === '100ms-local-access') window.__uc17Access = e.data.access; }); });
  async function open(role) { const invite = await ctx.newPage(); await invite.goto('https://localhost:8081/research-local/' + role + '.html'); const next = ctx.waitForEvent('page'); await invite.getByRole('button').click(); const p = await next; p.setDefaultTimeout(12000); await p.waitForLoadState('networkidle'); await p.waitForFunction(() => !!window.__uc17Access); await invite.close(); return p; }
  const host = await open('host'); viewer = await open('viewer');
  stage = 'real_publish';
  await host.evaluate(() => {
    const button = document.createElement('button'); button.textContent = 'Capture research tab'; Object.assign(button.style, { position: 'fixed', top: '0', left: '0', zIndex: '999' });
    button.onclick = async () => {
      try {
        window.__uc17PublishStep='capture'; const a = window.__uc17Access, headers = { Authorization: 'Bearer ' + a.accessToken, 'Content-Type': 'application/json' }, base = '/api/v1/sessions/' + a.sessionId;
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }); window.__uc17PublisherTracks = stream.getTracks();
        const state = (await (await fetch(base + '/state', { headers })).json()).data;
        window.__uc17PublishStep='start'; const start = await fetch(base + '/live-stream/commands', { method: 'POST', headers: { ...headers, 'Idempotency-Key': Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('') }, body: JSON.stringify({ action: 'START', expectedVersion: state.stream.version }) });
        window.__uc17StartStatus=start.status; if (start.status !== 200) throw new Error('start'); const data = (await start.json()).data;
        const peer = new RTCPeerConnection({ iceServers: [] }); window.__uc17PublisherPeer = peer; for (const track of stream.getTracks()) peer.addTrack(track, stream);
        await peer.setLocalDescription(await peer.createOffer());
        if (peer.iceGatheringState !== 'complete') await new Promise((resolve, reject) => { const t = setTimeout(() => reject(new Error('ice timeout')), 6000); peer.addEventListener('icegatheringstatechange', () => { if (peer.iceGatheringState === 'complete') { clearTimeout(t); resolve(); } }); });
        window.__uc17PublishStep='whip'; const response = await fetch('/media/sessions/' + a.sessionId + '/starts/' + data.stream.version + '/whip', { method: 'POST', headers: { Authorization: 'Bearer ' + a.accessToken, 'Content-Type': 'application/sdp' }, body: peer.localDescription.sdp });
        window.__uc17WhipStatus=response.status; if (response.status !== 201) throw new Error('publish'); await peer.setRemoteDescription({ type: 'answer', sdp: await response.text() }); window.__uc17Published = true;
      } catch (e) { window.__uc17PublishFailed = true; window.__uc17PublishError=e.name+': '+e.message.slice(0,160); }
    }; document.body.append(button);
  });
  await host.bringToFront(); await host.getByRole('button', { name: 'Capture research tab', exact: true }).click();
  await host.waitForFunction(() => window.__uc17Published || window.__uc17PublishFailed, null, { timeout: 20000 });
  out.publish_diagnostic=await host.evaluate(()=>({step:window.__uc17PublishStep,start:window.__uc17StartStatus,whip:window.__uc17WhipStatus,error:window.__uc17PublishError,peer:window.__uc17PublisherPeer?.connectionState,tracks:window.__uc17PublisherTracks?.map(t=>t.readyState)})); out.checkpoints.actual_tab_published = await host.evaluate(() => window.__uc17Published === true && window.__uc17PublisherTracks.every(t => t.readyState === 'live'));
  if (!out.checkpoints.actual_tab_published) throw new Error('Actual display capture precondition unavailable; no media delivery claimed.');
  await host.waitForFunction(async () => { const a = window.__uc17Access, r = await fetch('/api/v1/sessions/' + a.sessionId + '/state', { headers: { Authorization: 'Bearer ' + a.accessToken } }); return r.ok && (await r.json()).data.stream.status === 'LIVE'; }, null, { timeout: 25000, polling: 1000 });
  out.checkpoints.authenticated_provider_live = true;
  await viewer.waitForFunction(() => Array.from(document.querySelectorAll('video')).some(v => v.videoWidth > 0), null, { timeout: 25000 }); out.checkpoints.viewer_received_encoded_video = true;
  const api = async (page, command, path = '/stage-request-commands') => page.evaluate(async ({ command, path }) => {
    const a = window.__uc17Access, response = await fetch('/api/v1/sessions/' + a.sessionId + path, { method: 'POST', headers: { Authorization: 'Bearer ' + a.accessToken, 'Content-Type': 'application/json', 'Idempotency-Key': Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('') }, body: JSON.stringify(command) }); return { status: response.status, body: await response.json() };
  }, { command, path });
  stage = 'stage_leave'; const requested = await api(viewer, { action: 'CREATE' }); const request = requested.body.data.request;
  const accepted = await api(host, { action: 'ACCEPT', requestId: request.requestId, expectedVersion: request.version }); out.checkpoints.stage_role_accepted = accepted.status === 200 && accepted.body.data.participant.role === 'STAGE_PARTICIPANT';
  await viewer.getByText('Stage participant', { exact: true }).waitFor({ timeout: 15000 }); await new Promise(r => setTimeout(r, 3300));
  await viewer.getByRole('button', { name: 'Leave Session', exact: true }).click(); const modal = viewer.getByRole('dialog', { name: 'Leave session confirmation' });
  const leaveResponse = viewer.waitForResponse(r => r.url().endsWith('/departure-commands') && r.request().method() === 'POST'); await modal.getByRole('button', { name: 'Confirm leave', exact: true }).filter({ visible: true }).click();
  const left = await leaveResponse, data = (await left.json()).data; out.checkpoints.stage_departure_demoted = left.status() === 200 && data.participant.role === 'VIEWER' && data.participant.status === 'LEFT' && data.participant.microphoneEnabled === false && data.participant.cameraEnabled === false;
  await viewer.locator('[data-departure-state="LEFT"]').waitFor(); out.checkpoints.live_post_leave_visible = true;
  stage = 'pending_request_leave';
  const rejoined = await api(viewer, { displayName: 'Local Viewer', microphoneEnabled: false, cameraEnabled: false }, '/participants'); out.checkpoints.precondition_rejoin = rejoined.status === 201;
  const pending = await api(viewer, { action: 'CREATE' });
  const revision = await host.evaluate(async () => { const a = window.__uc17Access; return (await (await fetch('/api/v1/sessions/' + a.sessionId + '/state', { headers: { Authorization: 'Bearer ' + a.accessToken } })).json()).data.session.version; });
  const pendingLeft = await api(viewer, { kind: 'LEAVE', expectedVersion: revision }, '/departure-commands'); out.checkpoints.pending_departure_200 = pendingLeft.status === 200;
  const state = await host.evaluate(async () => { const a = window.__uc17Access; return (await (await fetch('/api/v1/sessions/' + a.sessionId + '/state', { headers: { Authorization: 'Bearer ' + a.accessToken } })).json()).data; });
  const cancelled = state.stageRequests.find(r => r.requestId === pending.body.data.request.requestId); out.checkpoints.pending_request_cancelled = cancelled?.status === 'CANCELLED' && cancelled.version === pending.body.data.request.version + 1 && !!cancelled.decidedAt;
  out.checkpoints.host_and_stream_continue = state.selfParticipant.status === 'JOINED' && state.session.status === 'LIVE' && state.stream.status === 'LIVE';
  await viewer.screenshot({ path: 'docs/03-audit/UC-17/screenshots/runtime-live-post-leave.png' }); out.status = Object.values(out.checkpoints).every(Boolean) ? 'pass' : 'incomplete';
} catch (e) { out.status = 'incomplete'; out.stage = stage; out.error = e.message.slice(0, 300); }
finally { await browser.close(); writeFileSync('docs/03-audit/UC-17/live-flow.json', JSON.stringify(out, null, 2) + '\n'); }
console.log(JSON.stringify(out));
