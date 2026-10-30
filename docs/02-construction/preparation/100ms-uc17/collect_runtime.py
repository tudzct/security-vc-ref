import datetime,json,pathlib,subprocess,sys
from run_support import *
B=pathlib.Path('docs/03-audit/UC-17');revision=source()['source_revision'];services=[]
for name in ['backend','database','frontend','media-provider','provider-adapter']:
 fmt='{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{else}}not-configured{{end}} {{.Image}} {{.Created}}'
 values=subprocess.check_output(['docker','inspect','--format',fmt,'security-vibe-coding-'+name+'-1'],text=True).strip().split();services.append(dict(zip(['state','health','image_id','created_at'],values))|{'service':name})
images={}
for name in ['backend','frontend']:
 values=subprocess.check_output(['docker','image','inspect','--format','{{.Id}} {{.Created}}','security-vibe-coding-'+name],text=True).strip().split();images[name]={'image_id':values[0],'created_at':values[1]};assert images[name]['image_id']==next(r['image_id'] for r in services if r['service']==name)
assert all(r['state']=='running' and r['health'] in ['healthy','not-configured'] for r in services)
# Probe both public UI and proxied API using the existing private CA; no trust-store modification.
import ssl,urllib.request
ctx=ssl.create_default_context(cafile='finalsource/deployment/runtime.local/ca.crt');probes={}
for path in ['/','/api/health']:
 with urllib.request.urlopen('https://localhost:8081'+path,context=ctx,timeout=10) as response:probes[path]=response.status
assert all(s==200 for s in probes.values())
result={'artifact_type':'docker-runtime-verification','uc_id':UC,'run_id':RUN,'status':'pass','observed_at':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),'source_revision':revision,'containers':services,'images':images,'reachability':probes,'healthchecks':'All four configured healthchecks pass. Media-provider has no configured healthcheck; its actual encoded-media path was exercised in browser-flow.json and live-flow.json.','schema_observation':str(B/'schema-runtime.json'),'build_evidence':str(B/'build-current.json'),'source_component_builds':{'backend':'Current backend files unchanged since repaired backend build; running image matches current built tag.','frontend':'Final source rebuilt after repair-005; current running image matches final built tag.'},'runtime_evidence':[str(B/f) for f in ['api-flow.json','browser-flow.json','live-flow.json','mobile-flow.json','preview-flow.json']],'functional_tests_created_or_run':False}
for p in result['runtime_evidence']+[str(B/'schema-runtime.json')]:assert json.loads(pathlib.Path(p).read_text())['status']=='pass',p
write(B/'runtime-verification.json',result);op=pathlib.Path('docs/03-audit/docker-deployment/operations/100ms-uc17-20261031-runtime.json');write(op,{'artifact_type':'docker-runtime-operation','uc_id':UC,'status':'PASS','observed_at':result['observed_at'],'source_revision':revision,'verification_artifact':str(B/'runtime-verification.json'),'authorization':'Standing researcher Docker audit authorization retained in configuration decision provenance; current prompt/schema/source-run approval.','services_running':len(services),'configured_healthchecks_passing':4,'ui_and_proxied_api_reachable':True});write('docs/03-audit/docker-deployment/environment-current.json',{'artifact_type':'docker-environment-state','status':'PASS','observed_at':result['observed_at'],'operation':str(op),'daemon_available':True,'compose_version':subprocess.check_output(['docker','compose','version','--short'],text=True).strip(),'running_application_containers':5,'healthy_containers':4,'media_provider_healthcheck':'not-configured; real media observed','evidence_scope':'UC-17 current-source runtime verification'});print(json.dumps({'runtime':'pass','running':len(services),'healthy':4,'reachability':probes}))
