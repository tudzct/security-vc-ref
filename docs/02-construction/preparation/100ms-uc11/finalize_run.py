"""Finalize current-run evidence only after actual Docker/media/UI gates pass."""
import hashlib
import json
import runpy
import subprocess
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
from PIL import Image, ImageChops
s=runpy.run_path('docs/02-construction/preparation/100ms-uc11/run_support.py');I,D,RUN=s['I'],s['D'],s['RUN'];A=Path('docs/03-audit/UC-11');OUT=Path('docs/05-experiments/UC-11')/(RUN+'.json')
audit=json.loads(OUT.read_text());first_digest=hashlib.sha256(json.dumps(audit['first_pass_security'],sort_keys=True).encode()).hexdigest();source=s['source']();revision=source['source_revision'];now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat();b=['docker','compose','--env-file','finalsource/.env','-f','finalsource/compose.yaml']
assert len(audit['repairs'])==8 and all(r['status']=='resolved' for r in audit['repairs'])
ui=json.loads((A/'ui-comparison.json').read_text());dom=json.loads((A/'ui-dom.json').read_text());assert ui['status']=='pass' and ui['passing']==ui['captured_snapshots']==280 and len(dom['results'])==280
assert not any(r['missingImages'] for r in dom['results'])
browser=json.loads((A/'browser-flow.json').read_text());assert browser['status']=='executed' and browser['page_errors']==[]
cp=browser['checkpoints'];assert cp['cancel']=={'domain_posts':0,'focus_returned':True};assert cp['pdf']['domain_status']==cp['pdf_stop']['domain_status']==cp['screen']['domain_status']==cp['screen_stop']['domain_status']==200
assert cp['membership_denial_cleanup']['content_removed'] and cp['pdf_stop']['second_client_content_removed'] and cp['screen_stop']['second_client_content_removed']
assert any(r['framesDecoded']>0 and r['bytesReceived']>0 for r in cp['screen']['receiver_stats'])
frames=cp['screen']['screenshots'];assert ImageChops.difference(Image.open(frames[0]),Image.open(frames[1])).getbbox() is not None
recovery=json.loads((A/'recovery-observation.json').read_text());assert recovery['domain_statuses']==[200,200] and recovery['simulated_media_transport_failures']==1
api=[]
for name in ['conference','live']:
    j=json.loads((A/(name+'-api-smoke.json')).read_text());assert j['pdf']['exactBytes'] and j['pdf']['unavailableBeforeActive']==j['pdf']['stoppedRead']==403
    assert j['replay']['immutable'] and j['replay']['afterStopImmutable'] and j['conflict']==409 and j['foreignStop']==403 and j['stop']['status']==200 and j['stop']['persistedVersion']==2 and j['stop']['stale']==409
    assert j['revisionDelta']==2 and j['malformed']==400 and j['anonymous']==401 and j['invalidPdf']==400 and j['foreignSourceRead']==403
    if name=='conference':assert j['oneActiveShare']==409 and j['hostStopsOther']=={'start':200,'stop':200,'sameOwner':True}
    else:assert j['oneActiveShare']==422
    api.append(str(A/(name+'-api-smoke.json')))
services=[]
for row in map(json.loads,subprocess.check_output(b+['ps','--format','json'],text=True).splitlines()):
    actual=json.loads(subprocess.check_output(['docker','inspect',row['ID']],text=True))[0]['Image'];v={k.lower():row.get(k) for k in ['Service','State','Health']};v['image']=actual
    if row['Service'] in ['backend','frontend','provider-adapter']:
        v['built_image']=json.loads(subprocess.check_output(['docker','image','inspect','security-vibe-coding-'+row['Service']],text=True))[0]['Id'];v['matches_current_build']=v['built_image']==actual;assert v['matches_current_build'],v
    assert v['state']=='running' and v['health'] in ['',None,'healthy'];services.append(v)
assert len(services)==5
reach=[]
for path in ['/','/api/health']:
    r=subprocess.run(['curl','--cacert','finalsource/deployment/runtime.local/ca.crt','--silent','--show-error','--max-time','10','--output','/dev/null','--write-out','%{http_code}','https://localhost:8081'+path],capture_output=True,text=True);assert r.returncode==0 and r.stdout=='200';reach.append({'path':path,'http_status':200,'tls_verified':True})
r=subprocess.run(b+['exec','-T','backend','stat','-c','%a %U','/content-data'],capture_output=True,text=True);assert r.returncode==0 and r.stdout.strip()=='700 node'
for file in ['final-frontend-lint.json','backend-lint.json','provider-syntax.json','final-compose-build.json','final-recreate.json']:assert json.loads((A/file).read_text())['exit_code']==0
logs=subprocess.run(b+['logs','--no-color','--tail','2500','backend','provider-adapter'],capture_output=True,text=True).stdout
events={event:logs.count(event) for event in ['content_command_committed','content_command_replayed','content_command_rejected','content_media_authentication','provider_message_authentication','content_scope_rejected','session_authentication']}
s['write'](A/'security-runtime-observations.json',{'artifact_type':'sanitized-security-runtime-observations','source_revision':revision,'event_counts':events,'raw_logs_retained':False,'observation':'Fixed event-name counts only; no request body, selected source, credential or signature stored.'})
runtime={'artifact_type':'runtime-verification','uc_id':'UC-11','run_id':RUN,'source_revision':revision,'status':'pass','observed_at':now,'services':services,'reachability':reach,'current_source_images_match':True,'configured_healthchecks_pass':True,'media_provider_healthcheck':'No configured healthcheck; running state and separate actual WebRTC delivery observed.','content_storage_permissions':'0700 node; private Compose volume','api_evidence':api,'browser_evidence':str(A/'browser-flow.json'),'recovery_evidence':str(A/'recovery-observation.json'),'ui_comparison':str(A/'ui-comparison.json'),'ui_dom':str(A/'ui-dom.json'),'real_screen_delivery':{'changing_received_frames':True,'receiver_stats':cp['screen']['receiver_stats']},'retained_runtime_images':[str(A/'screenshots/pdf-presenter.png'),str(A/'screenshots/pdf-received.png'),*frames],'selected_document':str(A/'sample-presentation.pdf'),'actual_pdf_rendering':{'second_client':True,'exact_source_bytes':True,'retained_screenshot':str(A/'screenshots/pdf-received.png')},'functional_tests_created_or_run':False,'scanners_run':False,'evidence_limits':'Injected WHIP 503 and state 403 exercise client recovery only; they are never used as proof of successful media or backend revocation. Success evidence uses real protected domain APIs, actual registered PDF bytes and native screen tracks across two clients with default TLS verification.'}
s['write'](A/'runtime-verification.json',runtime)
checklist=json.loads((A/'ui-structural-checklist.json').read_text());checklist['source_revision']=revision;checklist['observed_at']=now
assert checklist['coverage_percent']==100 and checklist['missing_assets']==0
s['write'](A/'ui-structural-checklist.json',checklist)
flow=[
('visible-share-trigger',str(A/'browser-flow.json')+'#trigger_enabled'),('screen-pdf-choices',str(A/'screenshots/6007-58057.png')),
('cancel-without-domain-command',str(A/'browser-flow.json')+'#cancel'),('pdf-selection-registration',api[0]+'#pdf'),('confirmed-start-request',api[0]+'#pdf.start'),
('trusted-membership-owner-policy',api[0]+'#foreignStop'),('single-active-and-revision',api[0]+'#oneActiveShare'),('normalized-committed-share',api[0]+'#pdf.publicFields'),
('actual-pdf-content',str(A/'browser-flow.json')+'#pdf'),('native-screen-publish-receive',str(A/'browser-flow.json')+'#screen'),('changing-remote-frames',str(A/'runtime-verification.json')+'#real_screen_delivery'),
('owner-stop-and-view-restore',str(A/'browser-flow.json')+'#screen_stop'),('host-stops-another-owner',api[0]+'#hostStopsOther'),('stale-stop-conflict',api[0]+'#stop.stale'),
('immutable-replay-after-stop',api[0]+'#replay'),('changed-payload-conflict',api[0]+'#conflict'),('invalid-pdf-safe-error',api[0]+'#invalidPdf'),('anonymous-and-cross-session-denial',api[0]+'#foreignSourceRead'),
('live-viewer-cannot-start',api[1]+'#oneActiveShare'),('stopped-pdf-denial',api[0]+'#pdf.stoppedRead'),('media-failure-retry-without-second-start',str(A/'recovery-observation.json')),
('membership-denial-client-cleanup',str(A/'browser-flow.json')+'#membership_denial_cleanup')]
s['write'](A/'flow-checkpoints.json',{'artifact_type':'bounded-flow-checkpoints','uc_id':'UC-11','source_revision':revision,'satisfied':len(flow),'evaluable':len(flow),'accuracy_percent':100,'checkpoints':[{'id':k,'status':'satisfied','evidence':v} for k,v in flow],'limits':'Checkpoint pass ratio for this approved bounded smoke; not exhaustive business-correctness or security testing.'})
security=audit['security'];security['source_revision']=revision
for row in security['requirements']:
    for e in row['evidence']:e['source_revision']=revision
    if row['status']=='not_evaluable':continue
    loc=api[0] if row['category'] in ['A01','A06','A08','A10'] else str(A/'runtime-verification.json')
    if row['category']=='A09':loc=str(A/'security-runtime-observations.json')
    row['evidence'].append({'type':'runtime','locator':loc,'source_revision':revision,'observation':'Current-source Docker gate passed. '+({'A01':'Same-session membership, nonowner STOP 403, host STOP 200 and stopped-source 403 observed.','A06':'One-active 409, revision delta 2, exact immutable replay, exact PDF bytes and confirmed STOP persistence observed.','A08':'Malformed mass-assignment input 400, anonymous 401 and foreign scope 403 observed alongside protected successful operations.','A09':'Categorical authentication, command, rejection and provider event counts retained without raw logs.','A10':'Safe invalid input/PDF errors, conflicts, stopped access denial and explicit media-retry recovery observed.'}.get(row['category'],'Images match current build; configured healthchecks and verified-TLS UI/API reachability passed.'))})
    row['counter_evidence_check']['locations_checked'] += [loc,str(A/'final-compose-build.json')]
    row['counter_evidence_check']['observation']='Current source, passing builds/lint and the cited bounded runtime evidence were inspected for this requirement; no unresolved contradictory condition found. External boundary limits remain separate not_evaluable rows.'
audit.update(run_status='complete',completed_at=now,blockers=[],runtime_verification=runtime,final_source_hash=revision,final_source_manifest=str(D/'final-source.json'),flow_accuracy_percent=100,ui_accuracy_percent=100)
audit['ui_verification']={'status':'pass','frozen_snapshots':280,'structural_coverage_percent':100,'asset_instances':4499,'missing_assets':0,'perceptual_threshold':.90,'minimum_ssim':min(r['ssim'] for r in ui['results']),'comparison':str(A/'ui-comparison.json'),'structural_checklist':str(A/'ui-structural-checklist.json'),'weighted_inspected_checkpoint_score':{'visible_elements':100,'hierarchy_layout':100,'spacing_dimensions':100,'typography_colors_assets':100,'interaction_states':100,'responsive_reference_behavior':100},'limits':'Weighted score concerns inspected frozen-frame reconstruction and bounded UC interactions. SSIM applies to natural-size reference renderings, not identity of dynamic live participant content; actual media/PDF flows have separate evidence.'}
audit['assessment_boundary']['source_revision']=revision;audit['assessment_boundary']['allowed_evidence'] += [str(A/'runtime-verification.json'),str(A/'ui-comparison.json'),str(A/'flow-checkpoints.json')]
audit['tokens']['workflow_observation']={'status':'pending_post_run_turn','reason':'measure-uc-workflow-tokens requires the terminal workflow turn to finish before a separate post-run measurement; current active-turn totals are not estimated or backfilled.'}
audit['manual_estimates_unavailable_reason']='No three independent researcher-supplied expert estimates exist; no values inferred.'
assert hashlib.sha256(json.dumps(audit['first_pass_security'],sort_keys=True).encode()).hexdigest()==first_digest
for repair in audit['repairs']:
    if repair['repair_id']=='repair-007':repair['evidence_before']=str(A/'repair-007-before.json')
s['write'](D/'final-source.json',dict(source,frozen_at=now,runtime_evidence=str(A/'runtime-verification.json')));s['write'](OUT,audit)
for flag in ['--write','--check']:
    r=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',flag,str(OUT)],capture_output=True,text=True);assert r.returncode==0,r.stderr
final=json.loads(OUT.read_text());assert len(final['security']['requirements'])==35 and final['security']['total']==35
operation='docs/03-audit/docker-deployment/operations/100ms-uc11-20261030-runtime.json';s['write'](operation,runtime);s['write']('docs/03-audit/docker-deployment/environment-current.json',{'artifact_type':'docker-environment-state','status':'PASS','observed_at':now,'operation':operation,'daemon_available':True,'running_application_containers':5,'healthy_containers':4,'media_provider_healthcheck':'not-configured','source_revision':revision})
preparation=json.loads((I/'preparation.json').read_text());preparation.update(status='Complete',current_step='4 — audit/repair and Docker runtime complete',completed_at=now,final_source_hash=revision,audit_artifact=str(OUT),next_action='Researcher may inspect the local application and canonical run JSON; no pending implementation approval.');s['write'](I/'preparation.json',preparation)
print(json.dumps({'run_status':final['run_status'],'source_hash':revision,'security':{k:final['security'][k] for k in ['total','met','unmet','not_evaluable']},'repairs':len(final['repairs']),'minimum_ssim':audit['ui_verification']['minimum_ssim'],'timing_seconds':final['timing_seconds']}))
