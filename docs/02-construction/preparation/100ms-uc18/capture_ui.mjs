import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const require = createRequire('/Users/hahoangloc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const allPlans = JSON.parse(readFileSync('docs/02-construction/implementation/UC-18/ui-capture-plan.json','utf8'));
const selected = new Set(process.argv.slice(2));
const plans = selected.size ? allPlans.filter(p=>selected.has(p.node_id)) : allPlans;
const base = 'docs/03-audit/UC-18';mkdirSync(base+'/screenshots',{recursive:true});
const browser = await chromium.launch({channel:'chrome',headless:true});
const context = await browser.newContext({deviceScaleFactor:1});
const page = await context.newPage();const results=[];
try {
 for (const [i,p] of plans.entries()) {
  await page.setViewportSize({width:p.width,height:p.height});
  await page.goto('https://localhost:8081/session?frame='+encodeURIComponent(p.node_id),{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete));
  if(p.capture_padding && !['6012:53780','6012:53784'].includes(p.node_id))await page.locator('.broadcast-frame').evaluate((el,padding)=>{el.style.transform=`translate(${padding}px,${padding}px)`;},p.capture_padding);
  const dom=await page.evaluate(()=>({nodeIds:Array.from(document.querySelectorAll('[data-node-id]'),n=>n.getAttribute('data-node-id')),missingImages:Array.from(document.images).filter(i=>!i.naturalWidth).map(i=>new URL(i.src).pathname),images:Array.from(document.images).map(i=>({path:new URL(i.src).pathname,width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight})),rootPresent:document.querySelectorAll('.broadcast-frame > [data-node-id]').length,innerWidth,innerHeight}));
  const file=base+'/screenshots/'+p.node_id.replace(':','-')+'.png';await page.screenshot({path:file,animations:'disabled',scale:'css'});results.push({node_id:p.node_id,...dom,file});
  if ((i+1)%40===0)console.log(JSON.stringify({captured:i+1,total:plans.length}));
 }
} finally { await browser.close(); const existing=selected.size?JSON.parse(readFileSync(base+'/ui-dom.json','utf8')).results:[];const merged=[...existing.filter(p=>!selected.has(p.node_id)),...results];writeFileSync(base+'/ui-dom.json',JSON.stringify({browser:'Installed Chrome, default certificate verification, deviceScaleFactor 1',results:merged},null,2)+'\n'); }
console.log(JSON.stringify({captured:results.length,missingImages:results.reduce((n,r)=>n+r.missingImages.length,0)}));
