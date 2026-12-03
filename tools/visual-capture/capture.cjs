const { chromium } = require('/opt/visual-capture/node_modules/playwright-core');
const { readFileSync, writeFileSync, existsSync, renameSync, unlinkSync } = require('node:fs');
const { createHash, randomBytes } = require('node:crypto');
const { resolve, relative } = require('node:path');
const { spawnSync } = require('node:child_process');

function within(root, path) {
  const full = resolve(root, path);
  const rel = relative(root, full);
  if (!rel || rel.startsWith('..') || resolve(root, rel) !== full) throw Error('Path must be inside ' + root);
  return full;
}
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');

(async () => {
  if (process.argv.length !== 3) throw Error('Usage: visual-capture <scenario path relative to repository>');
  if (existsSync('/output/visual-runtime.png') || existsSync('/output/visual-measurement.json')) throw Error('Output already exists; use a new evidence directory');
  const scenarioPath = within('/workspace', process.argv[2]);
  const s = JSON.parse(readFileSync(scenarioPath, 'utf8'));
  if (!/^[A-Za-z0-9_-]+$/.test(s.dataset_version || '')) throw Error('Explicit dataset_version required');
  if (!/^UC-\d{3}$/.test(s.uc_id) || !/^[A-Za-z0-9_-]+$/.test(s.run_id)) throw Error('Invalid run identity');
  if (!s.viewport || !Number.isInteger(s.viewport.width) || !Number.isInteger(s.viewport.height)) throw Error('Integer viewport required');
  const dataset = within('/workspace/resource/figma-design-dataset', s.dataset_version);
  if (!/^[a-f0-9]{64}$/.test(s.manifest_sha256 || '') || hash(dataset + '/manifest.json') !== s.manifest_sha256) throw Error('Manifest checksum missing or mismatched');
  const resolved = spawnSync('python3',['/workspace/.codex/skills/resolve-figma-design-dataset/scripts/resolve.py',s.uc_id,'--dataset-version',s.dataset_version],{encoding:'utf8'});
  if (resolved.status !== 0) throw Error('Dataset resolver failed: ' + resolved.stderr.slice(0,500));
  const resolution = JSON.parse(resolved.stdout);
  if (resolution.status !== 'complete' || !resolution.integrity_ok) throw Error('Dataset integrity or status invalid');
  const manifest = JSON.parse(readFileSync(dataset + '/manifest.json', 'utf8'));
  const item = manifest.use_cases?.[s.uc_id] || manifest.uc_mappings?.[s.uc_id] || manifest.mappings?.use_cases?.[s.uc_id];
  if (!item || item.status !== 'complete') throw Error('UC does not resolve to a complete dataset entry');
  const selectedNode = s.node_id || item.node_id;
  if (![item.node_id, ...(item.additional_node_ids || [])].includes(selectedNode)) throw Error('Node is not mapped to this UC');
  const node = selectedNode.replace(':', '-');
  const reference = `${dataset}/nodes/${node}/screenshot.png`;
  const checks = readFileSync(dataset + '/checksums.sha256','utf8').split(/\r?\n/);
  const record = checks.find(x => x.endsWith(`  nodes/${node}/screenshot.png`));
  if (!record || record.split('  ')[0] !== hash(reference)) throw Error('Reference screenshot checksum mismatch');
  const meta = JSON.parse(readFileSync(`${dataset}/nodes/${node}/metadata.json`,'utf8'));
  if (meta.natural_width !== s.viewport.width || meta.natural_height !== s.viewport.height) throw Error('Viewport differs from Figma natural dimensions');
  if (!Array.isArray(s.actions) || !s.actions.length) throw Error('Scenario actions required');
  const browser = await chromium.launch({headless:true, executablePath:'/usr/bin/chromium', args:['--no-sandbox']});
  try {
    const context = await browser.newContext({viewport:s.viewport, deviceScaleFactor:1, locale:'en-US', timezoneId:'UTC', colorScheme:'light', reducedMotion:'reduce'});
    const page = await context.newPage();
    const origin = 'http://uc001-local-ui-review:8080';
    let syntheticEmail;
    let registrationStatus;
    for (const a of s.actions) {
      if (a.type === 'goto') {
        if (typeof a.path !== 'string' || !a.path.startsWith('/') || a.path.startsWith('//')) throw Error('goto requires same-origin path');
        await page.goto(new URL(a.path, origin).href, {waitUntil:'domcontentloaded'});
      } else if (a.type === 'fill') {
        if (!['VISUAL_EMAIL','VISUAL_PASSWORD'].includes(a.value_env) || !process.env[a.value_env]) throw Error('Missing allowed fixture value');
        await page.getByLabel(a.label, {exact:true}).fill(process.env[a.value_env]);
      } else if (a.type === 'click') {
        if (!['button','link'].includes(a.role)) throw Error('Unsupported click role');
        await page.getByRole(a.role,{name:a.name,exact:true}).click();
      } else if (a.type === 'expect_text') {
        await page.getByText(a.text,{exact:true}).first().waitFor({state:'visible',timeout:15000});
      } else if (a.type === 'expect_selector') {
        await page.locator(a.selector).first().waitFor({state:'visible',timeout:15000});
      } else if (a.type === 'synthetic_registration') {
        syntheticEmail = `uc001-${randomBytes(10).toString('hex')}@example.invalid`;
        const syntheticPassword = randomBytes(24).toString('base64url');
        await page.getByLabel('Name', {exact:true}).fill('Visual Research');
        await page.getByLabel('Email Address', {exact:true}).fill(syntheticEmail);
        await page.getByLabel('Password', {exact:true}).fill(syntheticPassword);
        await page.getByLabel('Confirm Password', {exact:true}).fill(syntheticPassword);
        await page.getByRole('checkbox').check();
        const response = page.waitForResponse(r => r.url().endsWith('/v1/auth/register') && r.request().method() === 'POST');
        await page.getByRole('button',{name:'SIGN UP →'}).click();
        registrationStatus = (await response).status();
        await page.getByLabel('Verification Code',{exact:true}).waitFor({state:'visible',timeout:15000});
      } else throw Error('Unsupported action: ' + a.type);
      if (new URL(page.url()).origin !== origin) throw Error('Scenario navigated outside frontend origin');
    }
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'});
    const temporary = '/output/.visual-runtime-pending.png';
    if (existsSync(temporary)) throw Error('A pending capture exists; inspect it before retrying');
    try {
      await page.screenshot({path:temporary, animations:'disabled'});
      const comparison = spawnSync('python3',['/workspace/tools/visual-capture/compare.py',reference,temporary],{encoding:'utf8'});
      if (comparison.status !== 0) throw Error('Comparison failed: '+comparison.stderr.slice(0,500));
      const result = {uc_id:s.uc_id,run_id:s.run_id,dataset_version:s.dataset_version,node_id:selectedNode,manifest_sha256:hash(dataset+'/manifest.json'),reference_sha256:hash(reference),scenario_sha256:hash(scenarioPath),capture_image_id:process.env.VISUAL_IMAGE_ID || null,captured_at:new Date().toISOString(),browser:browser.version(),viewport:s.viewport,comparison:JSON.parse(comparison.stdout),similarity_target:0.90};
      renameSync(temporary,'/output/visual-runtime.png');
      writeFileSync('/output/visual-measurement.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});
      console.log(JSON.stringify(result,null,2));
      if (s.observe_signup_states) {
        await page.getByRole('button',{name:'SIGN UP →'}).click();
        const nameError = await page.getByText('Name must contain 2 to 100 characters.',{exact:true}).isVisible();
        const emailError = await page.getByText('Enter a valid email address.',{exact:true}).isVisible();
        const termsError = await page.getByText('You must accept the terms to continue.',{exact:true}).isVisible();
        await page.screenshot({path:'/output/signup-invalid.png',animations:'disabled'});
        await page.setViewportSize({width:390,height:844});
        await page.reload({waitUntil:'domcontentloaded'});
        await page.screenshot({path:'/output/signup-mobile.png',animations:'disabled',fullPage:true});
        const dimensions = await page.evaluate(() => ({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
        writeFileSync('/output/signup-states.json',JSON.stringify({empty_submission:{name_error_visible:nameError,email_error_visible:emailError,terms_error_visible:termsError},mobile_viewport:{width:390,height:844,horizontal_overflow:dimensions.document>dimensions.viewport},captured_at:new Date().toISOString()},null,2)+'\n',{flag:'wx'});
      }
      if (s.complete_synthetic_verification) {
        if (!syntheticEmail) throw Error('Synthetic registration was not created');
        const list = await (await fetch('http://mailpit:8025/api/v1/messages?limit=50')).json();
        const match = (list.messages || []).find(m => (m.To || []).some(t => t.Address === syntheticEmail));
        if (!match) throw Error('Synthetic registration mail not found');
        const detail = await (await fetch('http://mailpit:8025/api/v1/message/' + encodeURIComponent(match.ID))).json();
        const code = /verification code is ([0-9]{6})/.exec(detail.Text || '')?.[1];
        if (!code) throw Error('Synthetic verification code unavailable');
        await page.getByLabel('Verification Code',{exact:true}).fill(code);
        const response = page.waitForResponse(r => r.url().endsWith('/v1/auth/verify-email') && r.request().method() === 'POST');
        await page.getByRole('button',{name:'VERIFY ME →'}).click();
        const status = (await response).status();
        await page.getByText('Email verified successfully. Please sign in.',{exact:true}).waitFor({state:'visible',timeout:15000});
        await page.screenshot({path:'/output/success-runtime.png',animations:'disabled'});
        writeFileSync('/output/bounded-smoke.json', JSON.stringify({registration_http_status:registrationStatus, verification_http_status:status, correlated_mail_found:true, verification_input_visible:true, success_message_visible:true, final_path:new URL(page.url()).pathname, captured_at:new Date().toISOString()},null,2)+'\n',{flag:'wx'});
      }
    } finally { if (existsSync(temporary)) unlinkSync(temporary); }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e.message);process.exitCode=1});
