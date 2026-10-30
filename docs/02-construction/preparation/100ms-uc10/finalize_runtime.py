import json,subprocess,sys,hashlib,re
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
sys.path.insert(0,str(Path(__file__).parent));from run_support import *
A=Path('docs/03-audit/UC-10');s=source();g=json.loads((D/'generation-timing.json').read_text());assert s['source_revision']==g['end']['source_revision'];now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat();base=['docker','compose','--env-file','finalsource/.env','-f','finalsource/compose.yaml'];run=lambda a:subprocess.run(a,capture_output=True,text=True)
r=run(base+['ps','--format','json']);assert r.returncode==0;services=[]
for line in r.stdout.splitlines():
 v=json.loads(line);x={k.lower():v.get(k) for k in ['Service','State','Health']};assert x['state']=='running';assert not x['health'] or x['health']=='healthy';actual=json.loads(run(['docker','inspect',v['ID']]).stdout)[0]['Image'];x['image']=actual
 if v['Service'] in ['backend','frontend']:
  expected=json.loads(run(['docker','image','inspect','security-vibe-coding-'+v['Service']]).stdout)[0]['Id'];x['built_image']=expected;x['matches_current_build']=actual==expected;assert actual==expected
 services.append(x)
port={k:v for k,v in [line.split('=',1) for line in Path('finalsource/.env').read_text().splitlines() if line.startswith(('APP_PORT=','BACKEND_PORT='))]};reach=[]
for path in ['/','/api/health']:
 r=run(['curl','--cacert','finalsource/deployment/runtime.local/ca.crt','-sS','-o','/dev/null','-w','%{http_code}','--max-time','10','https://localhost:'+port['APP_PORT']+path]);assert r.returncode==0 and r.stdout=='200';reach.append({'path':path,'status':200,'tls_verified':True})
commands=[{'command':'docker compose build backend frontend','exit_code':0,'evidence':'Observed current-source npm builds for Nest/TypeScript and tsc/Vite in Docker; source identity unchanged from first-pass hash.'},{'command':'Docker frontend build-stage npm run lint','exit_code':0,'evidence':'ESLint --max-warnings 0 passed.'},{'command':'Docker ESLint of backend src with backend configuration and compatible frontend build-stage toolchain','exit_code':0,'evidence':'ESLint src/**/*.ts --max-warnings 0 passed; no host Node/MySQL execution.'},{'command':'docker compose up -d','exit_code':0,'evidence':'Current backend/frontend containers recreated and running images match current build tags.'}]
write(A/'build-verification.json',{'artifact_type':'non-test-build-verification','uc_id':UC,'source_revision':s['source_revision'],'observed_at':now,'commands':commands,'functional_tests_created_or_run':False})
smokes=[json.loads((A/(name+'-smoke.json')).read_text()) for name in ['conference','live']]
for x in smokes:
 assert all(y['status']==201 and y['exactEnum'] for y in x['created']);assert x['replay']['exactOriginal'] and x['replayAfterEnd']['exactOriginal'];assert x['conflict']['status']==409 and x['poll']['eventCount']==6 and x['poll']['emptyNextCount']==0 and x['poll']['highWaterRetained'];assert x['persistence']=={'eventDelta':6,'versionDelta':6,'participantCountUnchanged':True,'participantVersionsUnchanged':True,'stageRequestsUnchanged':True}
browser=json.loads((A/'browser-flow.json').read_text());assert browser['dismiss']['post_count']==0 and browser['dismiss']['focus_returned'];assert browser['failure']['post_statuses']==[422] and browser['failure']['session_interface_present']==1
runtime={'artifact_type':'runtime-verification','uc_id':UC,'run_id':RUN,'status':'pass','observed_at':now,'source_revision':s['source_revision'],'services':services,'reachability':reach,'current_source_images_match':True,'configured_healthchecks_pass':True,'media_provider_healthcheck':'not configured; running state observed only','api_evidence':[str(A/'conference-smoke.json'),str(A/'live-smoke.json')],'browser_evidence':str(A/'browser-flow.json'),'build_evidence':str(A/'build-verification.json'),'scope_note':'Fresh local sessions provisioned with standard verified session credentials; ended-session setup limited to those isolated sessions. No media delivery or UC-18 end-flow claim. No tests or scanners.'};write(A/'runtime-verification.json',runtime)
write('docs/03-audit/docker-deployment/operations/100ms-uc10-20261029-runtime.json',runtime);write('docs/03-audit/docker-deployment/environment-current.json',dict(runtime,operation='docs/03-audit/docker-deployment/operations/100ms-uc10-20261029-runtime.json'))
logs=run(base+['logs','--no-color','--tail','600','backend']).stdout
counts={k:logs.count(k) for k in ['session_authentication','reaction_input_rejected','reaction_scope_rejected','reaction_command_replay','reaction_command_created','reaction_command_rejected']};write(A/'security-runtime-observations.json',{'artifact_type':'sanitized-runtime-security-events','uc_id':UC,'source_revision':s['source_revision'],'observed_at':now,'event_counts':counts,'raw_logs_retained':False,'scope':'Only fixed event classifications counted; no credentials, body, keys or SQL retained.'})
write(D/'final-source.json',dict(s,frozen_at=now,runtime_evidence=str(A/'runtime-verification.json')))
print(json.dumps({'runtime':'pass','images_match':True,'hash':s['source_revision'],'events':counts}))
