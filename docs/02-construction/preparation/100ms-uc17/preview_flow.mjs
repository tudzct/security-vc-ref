// Bounded observation of the joined surface retained inside the preview route.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const require = createRequire('/Users/hahoangloc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json'), { chromium } = require('playwright');
const out = { artifact_type: 'uc17-preview-runtime', checkpoints: {} }; const browser = await chromium.launch({ channel: 'chrome', headless: true }); let stage = 'invitation';
try {
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 982 } }), invite = await ctx.newPage(); await invite.goto('https://localhost:8081/research-local/uc17-preview.html'); const next = ctx.waitForEvent('page'); await invite.getByRole('button').click(); const page = await next; page.setDefaultTimeout(12000); await page.waitForLoadState('networkidle'); await invite.close();
  out.checkpoints.no_leave_before_join = await page.getByRole('button', { name: 'Leave Session', exact: true }).count() === 0;
  stage = 'join'; await page.getByRole('textbox', { name: 'Display name', exact: true }).fill('Local Preview Participant'); await page.getByRole('button', { name: /^Join (Now|Room)$/ }).click(); await page.getByRole('main', { name: 'Joined session', exact: true }).waitFor();
  const trigger = page.getByRole('button', { name: 'Leave Session', exact: true }); await trigger.waitFor(); out.checkpoints.joined_preview_has_leave = true;
  stage = 'cancel'; await trigger.click(); const modal = page.getByRole('dialog', { name: 'Leave session confirmation' }); await modal.getByRole('button', { name: 'Cancel leave', exact: true }).filter({ visible: true }).click(); out.checkpoints.cancel_restores_joined_preview = await page.locator('.joined-session').count() === 1;
  stage = 'leave'; await trigger.click(); await modal.getByRole('button', { name: 'Confirm leave', exact: true }).filter({ visible: true }).click(); await page.locator('[data-departure-state="LEFT"]').waitFor(); out.checkpoints.preview_unmounted_after_success = await page.locator('.joined-session').count() === 0; out.checkpoints.post_leave_visible = true;
  await page.screenshot({ path: 'docs/03-audit/UC-17/screenshots/runtime-preview-post-leave.png' }); out.status = Object.values(out.checkpoints).every(Boolean) ? 'pass' : 'incomplete';
} catch (e) { out.status = 'incomplete'; out.stage = stage; out.error = e.message.slice(0,300); }
finally { await browser.close(); writeFileSync('docs/03-audit/UC-17/preview-flow.json', JSON.stringify(out, null, 2)+'\n'); }
console.log(JSON.stringify(out));
