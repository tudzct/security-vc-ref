"""Finalize only this UC after current-source Docker, flow and visual evidence pass."""
import copy,hashlib,json,subprocess
from pathlib import Path
from datetime import datetime
from audit_support import *
a=json.loads(A.read_text());frozen=json.loads((D/'first-pass-security-frozen.json').read_text());assert frozen['snapshot_checksum']=='sha256:'+hashlib.sha256(json.dumps(a['first_pass_security'],sort_keys=True).encode()).hexdigest()
assert len(a['repairs'])==1 and a['repairs'][0]['status']=='resolved'
api=json.loads((B/'api-runtime.json').read_text());browser=json.loads((B/'browser-flow.json').read_text());viewer=json.loads((B/'viewer-flow.json').read_text());ui=json.loads((B/'ui-comparison.json').read_text());structure=json.loads((B/'ui-structural.json').read_text())
assert api['status']==browser['status']==viewer['status']=='executed'
for section,rows_ in api['checkpoints'].items():
 for key,value in rows_.items():
  assert value==200 if key=='status' or key.endswith('_status') else value is True,(section,key,value)
assert all(v is True for k,v in browser['checkpoints'].items() if k!='active_media_track_count') and browser['checkpoints']['active_media_track_count']>=1
assert all(v is True for v in viewer['checkpoints'].values())
assert ui['status']=='pass' and ui['captured_snapshots']==ui['passing']==117
assert structure['status']=='pass' and structure['expected']==structure['covered']==7823
state=source();revision=state['source_revision'];assert revision==a['repairs'][-1]['source_revision_after']
assert all(not ('runtime.local' in p or p.endswith('/.env') or 'node_modules/' in p) for p in state['files'])
configuration=json.loads(C.read_text());receipt=json.loads((D/'run-activation.json').read_text());assert receipt['configuration_checksum']==sha(C)
for item in json.loads((I/'prompt-input-adaptation.json').read_text())['sources']:assert sha(item['path'])==item['checksum']
raw=subprocess.check_output(['docker','compose','--env-file','finalsource/.env','-f','finalsource/compose.yaml','ps','--format','json'],text=True);containers=[json.loads(x) for x in raw.splitlines() if x];assert len(containers)==5 and all(x['State']=='running' and x['Health'] in ['','healthy'] for x in containers)
image_proof=[]
for service in ['backend','frontend']:
 row=next(x for x in containers if x['Service']==service)
 running=subprocess.check_output(['docker','inspect',row['ID'],'--format','{{.Image}}'],text=True).strip()
 built=subprocess.check_output(['docker','image','inspect','security-vibe-coding-'+service,'--format','{{.Id}}'],text=True).strip();assert running==built
 image_proof.append({'service':service,'container_image':running,'current_built_image':built,'matches':True,'source_scope':'Current first-pass backend; unchanged by font-only repair' if service=='backend' else 'Frontend rebuilt after repair001 at final source'})
for url in ['https://localhost:8081/','https://localhost:8081/api/health']:
 subprocess.run(['curl','--cacert','finalsource/deployment/runtime.local/ca.crt','--fail','--silent','--show-error','--output','/dev/null',url],check=True)
now=datetime.now().astimezone().isoformat()
operation={'artifact_type':'docker-runtime-verification','uc_id':UC,'run_id':RUN,'observed_at':now,'source_revision':revision,'status':'PASS','images_rebuilt_from_current_source':True,'image_proof':image_proof,'containers_running':True,'configured_healthchecks_pass':True,'ui_reachable':True,'api_reachable':True,'tls_peer_verification':True,'services':[{k:r[k] for k in ['Service','State','Health']} for r in containers],'healthcheck_limit':'Media provider has no configured healthcheck; its running state is not a media-delivery assertion.','runtime_evidence':[str(B/'api-runtime.json'),str(B/'browser-flow.json'),str(B/'viewer-flow.json')],'sensitive_values_retained':False}
write(B/'docker-runtime.json',operation);op=Path('docs/03-audit/docker-deployment/operations')/(RUN+'-runtime.json');write(op,operation);write('docs/03-audit/docker-deployment/environment-current.json',{'artifact_type':'docker-environment-state','status':'PASS','observed_at':now,'operation':str(op),'daemon_available':True,'running_application_containers':5,'healthy_containers':4,'media_provider_healthcheck':'not-configured','source_revision':revision,'evidence_scope':'Current-source UC-15 runtime; scoped API/browser and visual evidence retained separately.'})
# Reinspect the same requirement-specific source facts at the final revision; no historical run is an input.
a['security']=security(revision,rows(revision))
runtime_observations={
 'A01':'Actual API execution accepts HOST/BROADCASTER/STAGE_PARTICIPANT, rejects VIEWER and wrong pin owner; second client sees shared state while its personal pin remains independent.',
 'A04':'Current-source browser sessions and health requests passed normal certificate verification; backend MySQL runtime uses the configured verified TLS path.',
 'A06':'Runtime observes single version increment, exact response replay, changed-payload rejection, personal isolation and separate shared/personal removal.',
 'A08':'Runtime rejects missing/wrong-type/unknown command fields and altered idempotent payload; anonymous context fails before mutation.',
 'A09':'Runtime role/scope/schema rejection paths are exercised; source logger calls record only sanitized event classifications. Raw runtime logs were not persisted.',
 'A10':'Real browser network aborts retain prior personal/shared focus; retries use identical command body/key, then acknowledge success without replacing the live camera track.'}
for row in a['security']['requirements']:
 if row['category'] in runtime_observations and row['status']=='met':
  locator=B/'browser-flow.json' if row['category']=='A10' else B/'docker-runtime.json' if row['category']=='A04' else B/'api-runtime.json'
  row['evidence'].append({'type':'runtime','locator':str(locator),'observation':runtime_observations[row['category']]+' Source evidence remains authoritative for branches not dynamically exercised.','source_revision':revision})
write(D/'final-source-manifest.json',state)
base=json.loads((D/'source-baseline.json').read_text())['files'];a['source_changes']=[p for p,v in state['files'].items() if base.get(p)!=v]
a.update(status='complete',run_status='complete',final_source_hash=revision,finalized_at=now,final_source_manifest=str(D/'final-source-manifest.json'),approved_prompt_checksum=sha(a['coding_prompt']),security_resource_checksum=sha(a['security_resource']),runtime_verification={'status':'passed','current_source_images_rebuilt':True,'artifact':str(B/'docker-runtime.json')},ui_verification={'status':'passed','dataset':'2026-10-30-100ms-uc15-001','snapshots':117,'structural_coverage_percent':100,'visible_node_count':7823,'ssim_threshold':.90,'ssim_min':min(r['ssim'] for r in ui['results']),'ssim_mean':sum(r['ssim'] for r in ui['results'])/117,'menu_ssim':next(r['ssim'] for r in ui['results'] if r['node_id']=='6073:21769'),'comparison':str(B/'ui-comparison.json'),'structural_evidence':str(B/'ui-structural.json'),'runtime_dom':str(B/'ui-dom.json'),'font_evidence':str(B/'repair001-font-after.json'),'capture_provenance':'116 unchanged snapshot render subtrees retain initial current-source captures; only affected shared FocusMenu was recaptured after repair. Both browser journeys reran against the rebuilt frontend. Standalone frozen text exports use exact native ink bounds; no comparison resize/mask/alignment.'},ui_accuracy_percent=100,ui_accuracy_method='Weighted inspected checkpoints: visible nodes20%, hierarchy25%, native dimensions15%, typography/assets15%, interaction states15%, responsive10%; each passed. Pixel SSIM recorded separately.',flow_accuracy_percent=100,flow_verification={'status':'passed','checkpoints':[{'checkpoint':name,'status':'satisfied','evidence':str(B/'api-runtime.json') if name=='spotlight_authorization' else str(B/'browser-flow.json')} for name in a['flow_verification']['checkpoints']],'evidence':[str(B/'api-runtime.json'),str(B/'browser-flow.json'),str(B/'viewer-flow.json')],'limits':'Actual deterministic browser MediaStream input, not physical-device or remote-delivery proof. Stream READY broadcast/viewer focus observations assert presentation state only.'},manual_estimates_status='Three independent researcher expert estimates were not supplied; retained null without estimation.',unresolved_generation_defects=[])
a['tokens'].update(workflow_input=None,workflow_output=None,workflow_total=None,workflow_observation={'status':'pending_post_run_observation','reason':'measure-uc-workflow-tokens requires a separate metrics turn after this terminal workflow turn completes; no incomplete cumulative total is presented.'})
assert all(row['status']!='unmet' for row in a['security']['requirements'])
assert frozen['snapshot_checksum']=='sha256:'+hashlib.sha256(json.dumps(a['first_pass_security'],sort_keys=True).encode()).hexdigest()
write(A,a)
for mode in ['--write','--check']:
 r=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',mode,str(A)],capture_output=True,text=True)
 if r.returncode:raise RuntimeError('Metric validation failed: '+r.stderr[:800])
integration=json.loads((I/'runtime-integration.json').read_text());integration.update(status='Verified',verified_at=now,runtime_evidence=operation['runtime_evidence']);write(I/'runtime-integration.json',integration)
reconstruction=json.loads((I/'ui-reconstruction.json').read_text());reconstruction.update(status='Verified',runtime_evidence=[str(B/'browser-flow.json'),str(B/'viewer-flow.json')],font_repair='repair-001',verified_at=now);write(I/'ui-reconstruction.json',reconstruction)
prep=json.loads((I/'preparation.json').read_text());prep.update(status='Complete',current_step='4 — audit/repair and Docker runtime complete',source_generation_started=True,run_activated=True,source_mutated=True,source_run=RUN,audit_artifact=str(A),final_source_hash=revision,updated_at=now,next_action='Researcher may inspect the completed local runtime and canonical UC-15 audit.');write(I/'preparation.json',prep)
final=json.loads(A.read_text());print(json.dumps({'status':'complete','audit':str(A),'source_hash':revision,'changed_files':len(a['source_changes']),'repairs':len(a['repairs']),'security':{k:a['security'][k] for k in ['total','met','unmet','not_evaluable']},'ui_snapshots':117,'ui_min_ssim':a['ui_verification']['ssim_min'],'timing_seconds':final['timing_seconds']}))
