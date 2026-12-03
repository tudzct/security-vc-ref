const { chromium } = require('/opt/visual-capture/node_modules/playwright-core');
const { writeFileSync, existsSync } = require('node:fs');

(async () => {
  const output = '/output';
  if (existsSync(output + '/states.json')) throw new Error('Capture output already exists');
  const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1468 }, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce' });
    const page = await context.newPage();
    const origin = 'http://frontend:8080';
    await page.goto(origin + '/sign-in', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.locator('#signin-password').waitFor({ state: 'visible', timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('button', { name: 'SIGN IN →', exact: true }).click();
    await page.getByText('Enter a valid email address.', { exact: true }).waitFor({ state: 'visible' });
    await page.screenshot({ path: output + '/invalid-form.png', animations: 'disabled' });
    const fieldFeedback = await page.locator('[role=alert]').allTextContents();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('#signin-password').waitFor({ state: 'visible' });
    await page.getByRole('button', { name: 'Show password', exact: true }).click();
    const visibilityType = await page.locator('#signin-password').getAttribute('type');
    await page.screenshot({ path: output + '/password-visible-empty.png', animations: 'disabled' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('#signin-password').waitFor({ state: 'visible' });
    await page.screenshot({ path: output + '/sign-in-mobile.png', fullPage: true, animations: 'disabled' });
    const mobile = await page.evaluate(() => ({ viewport_width: document.documentElement.clientWidth, document_width: document.documentElement.scrollWidth }));
    await page.getByRole('link', { name: 'Forget Password', exact: true }).click();
    await page.getByRole('heading', { name: 'Forget Password', exact: true }).waitFor({ state: 'visible' });
    await page.screenshot({ path: output + '/recovery-mobile.png', fullPage: true, animations: 'disabled' });
    const result = { uc_id: 'UC-002', run_id: 'RUN-UC002-002', captured_at: new Date().toISOString(), browser: browser.version(), capture_image_id: process.env.VISUAL_IMAGE_ID, desktop_viewport: { width: 1920, height: 1468 }, invalid_form_feedback: fieldFeedback, password_visibility_input_type: visibilityType, mobile_viewport: { width: 390, height: 844, ...mobile }, captures: ['invalid-form.png', 'password-visible-empty.png', 'sign-in-mobile.png', 'recovery-mobile.png'], limitations: 'No credentials, authenticated account, value-preservation check, throttling, loading, or service failure states captured.' };
    writeFileSync(output + '/states.json', JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify(result));
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
