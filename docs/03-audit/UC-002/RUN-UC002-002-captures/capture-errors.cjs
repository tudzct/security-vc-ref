const { chromium } = require('/opt/visual-capture/node_modules/playwright-core');
const { randomBytes } = require('node:crypto');
const { writeFileSync, existsSync } = require('node:fs');

(async () => {
  const out = '/output';
  if (existsSync(out + '/errors.json')) throw new Error('Capture output already exists');
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1468 }, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('http://frontend:8080/sign-in', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.locator('#signin-password').waitFor({ state: 'visible', timeout: 20000 });
    const email = page.getByLabel('Email Address', { exact: true });
    await email.fill('ui-' + randomBytes(12).toString('hex') + '@example.invalid');
    await page.locator('#signin-password').fill(randomBytes(24).toString('base64url'));
    await page.getByRole('button', { name: 'SIGN IN →', exact: true }).click();
    await page.getByText('Email or password is incorrect.', { exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.screenshot({ path: out + '/invalid-credentials.png', mask: [email], animations: 'disabled' });
    const passwordCleared = await page.locator('#signin-password').evaluate(el => el.value.length === 0);
    const offline = await context.newPage();
    await offline.route('**/api/v1/auth/session', route => route.abort('failed'));
    await offline.goto('http://frontend:8080/sign-in', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await offline.getByRole('button', { name: 'Retry', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await offline.screenshot({ path: out + '/session-unavailable-simulated.png', animations: 'disabled' });
    const result = { uc_id: 'UC-002', run_id: 'RUN-UC002-002', captured_at: new Date().toISOString(), browser: browser.version(), capture_image_id: process.env.VISUAL_IMAGE_ID, invalid_credentials: { generic_message_visible: true, password_cleared: passwordCleared, identity_masked_in_capture: true }, session_unavailable: { simulation: 'Browser request to session endpoint aborted; backend was not stopped.', retry_visible: true }, captures: ['invalid-credentials.png', 'session-unavailable-simulated.png'], limitations: 'Only a synthetic unknown-identity 401 and a browser-simulated session network failure were captured; neither represents all credential or outage variants.' };
    writeFileSync(out + '/errors.json', JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify(result));
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
