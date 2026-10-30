import { mkdirSync, readFileSync, writeFileSync, chownSync, chmodSync } from 'node:fs';
const services={backend:{uid:1000,files:['backend.key','backend.crt','backend-sign.key','backend-sign.pub','adapter-sign.pub','provider-control.token']},adapter:{uid:1000,files:['provider-adapter.key','provider-adapter.crt','adapter-sign.key','backend-sign.pub','provider-control.token']},frontend:{uid:101,files:['frontend.key','frontend.crt']},database:{uid:999,files:['database.key','database.crt']},media:{uid:65534,files:['media-provider.key','media-provider.crt']}};
for(const [name,{uid,files}] of Object.entries(services)){const dir='/out/'+name;mkdirSync(dir,{recursive:true});chmodSync(dir,0o700);for(const file of ['ca.crt',...files]){const dest=dir+'/'+file;writeFileSync(dest,readFileSync('/input/'+file),{mode:0o600});chmodSync(dest,0o600);chownSync(dest,uid,uid);}chownSync(dir,uid,uid);}

mkdirSync('/out/launch',{recursive:true});chownSync('/out/launch',1000,101);chmodSync('/out/launch',0o2750);

mkdirSync('/out/content',{recursive:true});chownSync('/out/content',1000,1000);chmodSync('/out/content',0o700);

// Private shared recording storage; media writer uid 65534, adapter reader group 65534.
mkdirSync("/out/recordings",{recursive:true});chownSync("/out/recordings",65534,65534);chmodSync("/out/recordings",0o2770);
