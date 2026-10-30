// Bounded mobile UI observation of the approved Leave/Cancel/failure/success flow.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const require = createRequire('/Users/hahoangloc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json'), { chromium } = require('playwright');
const out = { artifact_type: 'uc17-mobile-runtime', viewport: { width: 393, height: 852 }, checkpoints: {} };
const browser = await chromium.launch({ channel: 'chrome', headless: true }); let page, stage = 'invitation';
try {
  const ctx = await browser.newContext({ viewport: out.viewport, deviceScaleFactor: 1 });
  const invite = await ctx.newPage(); await invite.goto('https://localhost:8081/research-local/viewer.html'); const next = ctx.waitForEvent('page'); await invite.getByRole('button').click(); page = await next; page.setDefaultTimeout(10000); await page.waitForURL('**/session'); await page.waitForLoadState('networkidle'); await invite.close();
  const trigger = page.getByRole('button', { name: 'Leave Session', exact: true }); await trigger.waitFor(); stage = 'cancel'; let commands = 0; page.on('request', r => { if (r.url().endsWith('/departure-commands') && r.method() === 'POST') commands++; });
  await trigger.click(); const modal = page.getByRole('dialog', { name: 'Leave session confirmation' }); await modal.waitFor();
  out.checkpoints.mobile_confirmation = await modal.locator('.leave-mobile button').filter({ visible: true }).count() === 2;
  out.checkpoints.end_not_enabled = await modal.getByRole('button', { name: /End Session/ }).count() === 0;
  await modal.getByRole('button', { name: 'Cancel leave', exact: true }).filter({ visible: true }).click(); out.checkpoints.cancel_no_command = commands === 0;
  stage = 'failure'; await page.route('**/departure-commands', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, statusCode: 503, message: 'The request could not be completed.' }) }));
  await trigger.click(); await modal.getByRole('button', { name: 'Confirm leave', exact: true }).filter({ visible: true }).click(); await modal.getByRole('alert').waitFor();
  out.checkpoints.failure_retains_joined = await page.locator('[data-departure-state="JOINED"]').count() === 1; await modal.getByRole('button', { name: 'Cancel leave', exact: true }).filter({ visible: true }).click(); await page.unroute('**/departure-commands');
  stage = 'success'; await trigger.click(); await page.screenshot({ path: 'docs/03-audit/UC-17/screenshots/runtime-mobile-dialog.png' });
  const response = page.waitForResponse(r => r.url().endsWith('/departure-commands') && r.request().method() === 'POST'); await modal.getByRole('button', { name: 'Confirm leave', exact: true }).filter({ visible: true }).click(); out.checkpoints.real_departure_200 = (await response).status() === 200;
  await page.locator('[data-departure-state="LEFT"]').waitFor(); out.checkpoints.post_leave_visible = true; await page.screenshot({ path: 'docs/03-audit/UC-17/screenshots/runtime-mobile-post-leave.png' }); out.status = Object.values(out.checkpoints).every(Boolean) ? 'pass' : 'incomplete';
} catch (e) { out.status = 'incomplete'; out.stage = stage; out.error = e.message.slice(0, 300); }
finally { await browser.close(); writeFileSync('docs/03-audit/UC-17/mobile-flow.json', JSON.stringify(out, null, 2) + '\n'); }
console.log(JSON.stringify(out));
