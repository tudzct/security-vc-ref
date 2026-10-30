import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
const require=createRequire('/Users/hahoangloc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');const {chromium}=require('playwright');
const base='docs/03-audit/UC-11';mkdirSync(base+'/screenshots',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-usermedia-screen-capturing','--auto-select-tab-capture-source-by-title=UC11 Safe Screen']});
const context=await browser.newContext({viewport:{width:1512,height:982},deviceScaleFactor:1});
await context.addInitScript(()=>{window.__uc11CaptureErrors=[];const capture=navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getDisplayMedia=(...args)=>capture(...args).catch(e=>{window.__uc11CaptureErrors.push({name:e.name,message:e.message});throw e;});const Native=window.RTCPeerConnection;window.__uc11Peers=[];window.__uc11RtcEvents=[];window.RTCPeerConnection=class extends Native{constructor(...args){super(...args);window.__uc11Peers.push(this);for(const event of ['icegatheringstatechange','connectionstatechange','signalingstatechange'])this.addEventListener(event,()=>window.__uc11RtcEvents.push({event,gathering:this.iceGatheringState,connection:this.connectionState,signaling:this.signalingState}));}};});
const evidence={artifact_type:'browser-flow-evidence',uc_id:'UC-11',browser:'Installed Chrome headless; default certificate verification; real getDisplayMedia tab capture',checkpoints:{}};
const errors=[],network=[];let host,viewer;
try {
 const source=await context.newPage();await source.goto('https://localhost:8081/research-local/uc11-source.html');
 async function open(role){const invite=await context.newPage();await invite.goto('https://localhost:8081/research-local/uc11-conference-'+role+'.html');const next=context.waitForEvent('page');await invite.getByRole('button').click();const page=await next;await page.waitForLoadState('networkidle');page.on('pageerror',e=>errors.push(e.message.slice(0,200)));page.on('response',r=>{if(r.url().includes('/media/'))network.push({method:r.request().method(),path:new URL(r.url()).pathname.replace(/[0-9a-f]{64}/g,'SOURCE'),status:r.status(),location:r.headers()['location']?.replace(/[0-9a-f]{64}/g,'SOURCE')});});page.on('requestfailed',r=>{if(r.url().includes('/media/'))network.push({failed:r.failure()?.errorText,path:new URL(r.url()).pathname.replace(/[0-9a-f]{64}/g,'SOURCE')});});return page;}
 host=await open('host');viewer=await open('viewer');
 await host.getByRole('button',{name:'Share presentation content',exact:true}).waitFor();
 await host.getByRole('button',{name:'Share presentation content',exact:true}).isEnabled().then(ok=>{evidence.checkpoints.trigger_enabled=ok;});
 const statuses=[];host.on('response',r=>{if(r.url().endsWith('/content-share/commands'))statuses.push(r.status());});
 await host.getByRole('button',{name:'Share presentation content',exact:true}).click();await host.getByRole('button',{name:'Cancel',exact:true}).click();
 evidence.checkpoints.cancel={domain_posts:statuses.length,focus_returned:await host.getByRole('button',{name:'Share presentation content',exact:true}).evaluate(e=>e===document.activeElement)};
 await host.getByRole('button',{name:'Share presentation content',exact:true}).click();await host.getByRole('button',{name:'Share PDF',exact:false}).click();
 await host.getByLabel('Choose PDF file',{exact:true}).setInputFiles(base+'/sample-presentation.pdf');
 await host.getByRole('button',{name:'Start Sharing',exact:true}).click();
 await viewer.getByTitle('Shared PDF presentation').waitFor({timeout:20000});await viewer.waitForTimeout(2500);
 await viewer.screenshot({path:base+'/screenshots/pdf-received.png'});await host.screenshot({path:base+'/screenshots/pdf-presenter.png'});
 evidence.checkpoints.pdf={domain_status:statuses.at(-1),second_client_iframe:await viewer.getByTitle('Shared PDF presentation').count(),screenshot:base+'/screenshots/pdf-received.png'};
 await viewer.route('**/api/v1/sessions/*/state*',route=>route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({success:false,statusCode:403,message:'The request could not be completed.',timestamp:new Date().toISOString(),path:'/api/v1/sessions/SCOPED/state'})}));
 await viewer.getByRole('region',{name:'Presentation content',exact:true}).waitFor({state:'detached',timeout:16000});evidence.checkpoints.membership_denial_cleanup={injected_state_rejection:403,content_removed:true};
 await viewer.unroute('**/api/v1/sessions/*/state*');await viewer.getByTitle('Shared PDF presentation').waitFor({timeout:16000});
 await host.getByRole('button',{name:'Stop Sharing',exact:true}).click();await viewer.getByRole('region',{name:'Presentation content',exact:true}).waitFor({state:'detached',timeout:15000});
 evidence.checkpoints.pdf_stop={domain_status:statuses.at(-1),second_client_content_removed:true};
 await host.getByRole('button',{name:'Share presentation content',exact:true}).click();await host.bringToFront();await host.getByRole('button',{name:'Share Screen',exact:false}).click();
 await host.getByRole('dialog',{name:'Share Screen',exact:true}).waitFor({timeout:15000});
 await host.getByRole('button',{name:'Start Sharing',exact:true}).click();
 const remote=viewer.locator('video[data-content-video="remote"]');await remote.waitFor({timeout:20000});await remote.evaluate(v=>new Promise(resolve=>{if(v.readyState>=2&&v.videoWidth>0)resolve();else v.addEventListener('loadeddata',()=>resolve(),{once:true});}));
 await remote.screenshot({path:base+'/screenshots/screen-received-first.png'});await viewer.waitForTimeout(1400);await remote.screenshot({path:base+'/screenshots/screen-received-second.png'});
 const stats=await viewer.evaluate(async()=>{const values=[];for(const peer of window.__uc11Peers){const reports=await peer.getStats();for(const r of reports.values())if(r.type==='inbound-rtp'&&r.kind==='video')values.push({framesDecoded:r.framesDecoded,bytesReceived:r.bytesReceived,packetsReceived:r.packetsReceived,frameWidth:r.frameWidth,frameHeight:r.frameHeight});}return values;});
 const settings=await host.locator('video[data-content-video="local"]').first().evaluate(v=>{const s=v.srcObject?.getVideoTracks()[0]?.getSettings();return {displaySurface:s?.displaySurface,width:s?.width,height:s?.height,frameRate:s?.frameRate};});
 evidence.checkpoints.screen={domain_status:statuses.at(-1),native_capture_settings:settings,receiver_stats:stats,screenshots:[base+'/screenshots/screen-received-first.png',base+'/screenshots/screen-received-second.png']};
 await host.getByRole('button',{name:'Stop Sharing',exact:true}).click();await viewer.getByRole('region',{name:'Presentation content',exact:true}).waitFor({state:'detached',timeout:15000});
 evidence.checkpoints.screen_stop={domain_status:statuses.at(-1),second_client_content_removed:true};
 evidence.status='executed';
}catch(error){evidence.status='incomplete';evidence.error=String(error.message).slice(0,1600);if(host){evidence.capture_errors=await host.evaluate(()=>window.__uc11CaptureErrors);evidence.rtc=await host.evaluate(()=>({events:window.__uc11RtcEvents,peers:window.__uc11Peers.map(p=>({gathering:p.iceGatheringState,connection:p.connectionState,localType:p.localDescription?.type,remoteType:p.remoteDescription?.type,senders:p.getSenders().map(s=>({kind:s.track?.kind,state:s.track?.readyState}))}))}));}if(host)await host.screenshot({path:base+'/screenshots/browser-error.png'});}
finally{evidence.page_errors=errors;evidence.media_network=network;writeFileSync(base+'/browser-flow.json',JSON.stringify(evidence,null,2)+'\n');await browser.close();}
console.log(JSON.stringify(evidence));
