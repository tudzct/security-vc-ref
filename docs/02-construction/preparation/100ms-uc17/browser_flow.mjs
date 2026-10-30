// Bounded Chrome observation of the authorized UC-17 flow, using actual tab capture.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
const require = createRequire('/Users/hahoangloc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const out = { artifact_type: 'uc17-browser-runtime', media_boundary: 'Actual research application tab display capture. No prerecorded/fake media or simulated provider success. UI error injection is explicitly limited to the departure failure branch.', checkpoints: {} };
mkdirSync('docs/03-audit/UC-17/screenshots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--auto-select-tab-capture-source-by-title=Security vibe coding', '--auto-accept-this-tab-capture', '--enable-usermedia-screen-capturing'] });
let page, stage = 'invitation';
try {
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 982 } });
  await ctx.addInitScript(() => {
    window.__uc17Tracks = []; window.__uc17Peers = [];
    const original = navigator.mediaDevices?.getDisplayMedia.bind(navigator.mediaDevices);
    if (original) navigator.mediaDevices.getDisplayMedia = async (...args) => { const stream = await original(...args); window.__uc17Tracks.push(...stream.getTracks()); return stream; };
    const Native = window.RTCPeerConnection;
    window.RTCPeerConnection = class extends Native { constructor(...args) { super(...args); window.__uc17Peers.push(this); } };
  });
  async function open(role) { const invite = await ctx.newPage(); await invite.goto('https://localhost:8081/research-local/' + role + '.html'); const next = ctx.waitForEvent('page'); await invite.getByRole('button').click(); const p = await next; p.setDefaultTimeout(10000); await p.waitForURL('**/session'); await p.waitForLoadState('networkidle'); await invite.close(); return p; }
  const host = await open('host'); page = await open('viewer');
  await page.getByRole('button', { name: 'Leave Session', exact: true }).waitFor();
  out.checkpoints.host_leave_absent = await host.getByRole('button', { name: 'Leave Session', exact: true }).count() === 0;
  let commands = 0; page.on('request', req => { if (req.method() === 'POST' && req.url().endsWith('/departure-commands')) commands++; });
  stage = 'trigger_cancel';
  await page.getByRole('button', { name: 'Leave Session', exact: true }).click();
  const modal = page.getByRole('dialog', { name: 'Leave session confirmation' }); await modal.waitFor(); out.checkpoints.visible_trigger_and_confirmation = true;
  await modal.getByRole('button', { name: 'Cancel leave', exact: true }).filter({ visible: true }).click();
  out.checkpoints.cancel_has_no_command = commands === 0;
  out.checkpoints.cancel_restores_joined = await page.locator('[data-departure-state="JOINED"]').count() === 1;
  out.checkpoints.cancel_restores_focus = await page.getByRole('button', { name: 'Leave Session', exact: true }).evaluate(el => document.activeElement === el);
  stage = 'actual_share'; await page.bringToFront();
  await page.getByRole('button', { name: 'Share presentation content', exact: true }).click();
  await page.getByRole('button', { name: 'Share Screen Share a tab, window or your entire screen' }).click();
  await page.getByRole('dialog', { name: 'Share Screen', exact: true }).getByRole('button', { name: 'Start Sharing', exact: true }).click();
  await page.getByRole('button', { name: 'Stop Sharing', exact: true }).waitFor({ timeout: 20000 });
  await page.waitForFunction(() => window.__uc17Tracks.length > 0 && window.__uc17Tracks.every(t => t.readyState === 'live') && window.__uc17Peers.some(p => p.connectionState === 'connected'), null, { timeout: 25000 });
  out.checkpoints.actual_screen_share_connected = true;
  await host.getByRole('region', { name: 'Presentation content' }).waitFor({ timeout: 15000 });
  await host.waitForFunction(() => Array.from(document.querySelectorAll('video')).some(v => v.videoWidth > 0), null, { timeout: 25000 }); out.checkpoints.other_client_received_real_video = true;
  stage = 'failure';
  await page.route('**/departure-commands', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, statusCode: 503, code: 'SERVICE_UNAVAILABLE', message: 'The request could not be completed.', timestamp: new Date().toISOString(), path: '/api/v1/sessions/local/departure-commands' }) }));
  await page.getByRole('button', { name: 'Leave Session', exact: true }).click(); await modal.getByRole('button', { name: 'Confirm leave', exact: true }).filter({ visible: true }).click();
  await modal.getByRole('alert').waitFor(); out.checkpoints.failure_keeps_joined = await page.locator('[data-departure-state="JOINED"]').count() === 1;
  out.checkpoints.failure_message_safe = await modal.getByRole('alert').innerText() === 'The request could not be completed.';
  await modal.getByRole('button', { name: 'Cancel leave', exact: true }).filter({ visible: true }).click(); await page.unroute('**/departure-commands');
  stage = 'confirm_leave';
  await page.getByRole('button', { name: 'Leave Session', exact: true }).click();
  await page.screenshot({ path: 'docs/03-audit/UC-17/screenshots/runtime-leave-dialog.png' });
  const resultPromise = page.waitForResponse(r => r.url().endsWith('/departure-commands') && r.request().method() === 'POST');
  await modal.getByRole('button', { name: 'Confirm leave', exact: true }).filter({ visible: true }).click();
  const result = await resultPromise; out.checkpoints.departure_real_200 = result.status() === 200;
  await page.locator('[data-departure-state="LEFT"]').waitFor(); out.checkpoints.post_leave_visible = true;
  await page.waitForFunction(() => window.__uc17Tracks.length > 0 && window.__uc17Tracks.every(t => t.readyState === 'ended') && window.__uc17Peers.every(p => p.connectionState === 'closed'), null, { timeout: 10000 }); out.checkpoints.actual_local_tracks_and_peers_disposed = true;
  await host.getByRole('region', { name: 'Presentation content' }).waitFor({ state: 'detached', timeout: 15000 }); out.checkpoints.other_client_share_removed = true;
  out.checkpoints.other_session_available = await host.locator('.conference-page[data-session-kind="VIDEO_CONFERENCE"]').count() === 1;
  out.checkpoints.joined_controls_removed = await page.getByRole('button', { name: 'Leave Session', exact: true }).count() === 0;
  await page.screenshot({ path: 'docs/03-audit/UC-17/screenshots/runtime-post-leave.png' });
  out.status = Object.values(out.checkpoints).every(Boolean) ? 'pass' : 'incomplete';
} catch (e) {
  out.status = 'incomplete'; out.stage = stage; out.error = e.message.slice(0, 350);
  if (page) { out.notices = await page.getByRole('alert').allTextContents(); await page.screenshot({ path: 'docs/03-audit/UC-17/screenshots/runtime-blocked.png' }).catch(() => {}); }
} finally { await browser.close(); writeFileSync('docs/03-audit/UC-17/browser-flow.json', JSON.stringify(out, null, 2) + '\n'); }
console.log(JSON.stringify(out));
