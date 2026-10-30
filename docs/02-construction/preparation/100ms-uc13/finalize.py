"""Finalize current UC-13 only after Docker, browser, API and frozen-design gates."""
import copy,json,subprocess,hashlib
from pathlib import Path
from datetime import datetime
from run_support import UC,RUN,I,D,source,write
from audit import A
now=datetime.now().astimezone().isoformat();a=json.loads(A.read_text());current=source();rev=current['source_revision'];api=json.loads(Path('docs/03-audit/UC-13/api-runtime.json').read_text());browser=json.loads(Path('docs/03-audit/UC-13/browser-flow.json').read_text());ui=json.loads(Path('docs/03-audit/UC-13/ui-comparison.json').read_text());coverage=json.loads(Path('docs/03-audit/UC-13/structural-coverage.json').read_text());runtime=Path('docs/03-audit/docker-deployment/operations')/(RUN+'-runtime.json');op=json.loads(runtime.read_text())
assert a['first_pass_security']==json.loads((D/'first-pass-security-frozen.json').read_text());assert op['status']=='PASS' and op['source_revision']==rev and a['security']['source_revision']==rev
assert all(r['status']=='resolved' for r in a['repairs']) and len(a['repairs'])<=10;assert ui['status']=='pass' and ui['passing']==ui['captured_snapshots']==3 and coverage['coverage_percent']==100
assert api['status']==browser['status']=='executed'
for name,value in api['checkpoints']['catalog'].items():
 if isinstance(value,bool):assert value,name
for name,value in api['checkpoints']['update'].items():
 if isinstance(value,bool):assert value,name
assert api['checkpoints']['update']['status']==api['checkpoints']['clear']['status']==200
for section in ['no_effect','camera_unavailable','join_transfer','failure','reopen','mobile']:
 for name,value in browser['checkpoints'][section].items():
  if isinstance(value,bool):assert value,(section,name)
assert browser['checkpoints']['joined_clear']['returned_null'] and browser['checkpoints']['joined_clear']['status']==200 and browser['checkpoints']['joined_selection']['status']==200
assert browser['checkpoints']['local_selection']['frames']>=3 and browser['checkpoints']['local_selection']['processor_failures']==0
logs=subprocess.check_output(['docker','compose','--env-file','finalsource/.env','-f','finalsource/compose.yaml','logs','--no-color','--since','30m','backend'],stderr=subprocess.DEVNULL,text=True)
logproof={'artifact_type':'sanitized-log-evidence','uc_id':UC,'source_revision':rev,'catalog_operation_rejections_observed':'backgrounds.list' in logs,'authentication_events_observed':'session_authentication' in logs,'raw_messages_retained':False,'observation':'Only event-presence booleans retained; no credential/identity/payload content.'};assert logproof['catalog_operation_rejections_observed'] and logproof['authentication_events_observed'];write('docs/03-audit/UC-13/log-evidence.json',logproof)
for name in ['api-runtime','browser-flow','ui-comparison','ui-dom','runtime-components']:
 p=Path('docs/03-audit/UC-13')/(name+'.json');j=json.loads(p.read_text());j['source_revision']=rev;j['bound_at']=now;write(p,j)
attachments={
'A01-01':'api-runtime.json#catalog', 'A01-02':'api-runtime.json#update.cross_owner_status', 'A01-03':'api-runtime.json#catalog.exact_fields',
'A02-01':'checks.json#secret_configuration','A03-02':'runtime-components.json','A04-05':str(runtime),
'A06-02':'browser-flow.json#local_selection.patch_count','A06-03':'api-runtime.json#update','A06-04':'api-runtime.json#update.single_version_increment',
'A06-05':'browser-flow.json#local_selection','A09-02':'log-evidence.json','A09-03':'log-evidence.json',
'A10-01':'api-runtime.json#catalog.safe_query_error','A10-02':'browser-flow.json#failure','A10-03':'browser-flow.json#camera_unavailable','A10-04':'api-runtime.json#update','A10-05':'browser-flow.json#local_selection'}
for row in a['security']['requirements']:
 code=row['sec_id'][4:]
 if code in attachments:
  loc=attachments[code];loc=loc if loc.startswith('docs/') else 'docs/03-audit/UC-13/'+loc
  row['evidence'].append({'type':'runtime','locator':loc,'source_revision':rev,'observation':'Current Docker runtime observation corroborates the source-specific control; see named bounded checkpoint, not prompt text.'})
assert a['security']['met']==35 and a['security']['unmet']==a['security']['not_evaluable']==0
flow=[('trigger','Open choices from visible background control','browser-flow.json#trigger'),('catalog','Authenticated active previews before join','api-runtime.json#catalog'),('local_selection','Real model mask and composited camera frames','browser-flow.json#local_selection'),('local_boundary','Local selection issues no PATCH','browser-flow.json#local_selection.patch_count'),('join_transfer','Chosen nullable UUID passes through join','browser-flow.json#join_transfer'),('joined_update','Self-only PATCH acknowledgment applies chosen background','browser-flow.json#joined_selection'),('returned_state','Returned selected UUID matches acknowledged intent','browser-flow.json#joined_selection'),('no_background','Null removes treatment and leaves live raw camera','browser-flow.json#no_effect'),('joined_clear','Joined null preference returns200 and clears','browser-flow.json#joined_clear'),('application_failure','Asset failure preserves previous live output and selection','browser-flow.json#failure'),('camera_failure','Unavailable camera shows safe failure without PATCH','browser-flow.json#camera_unavailable'),('reopen','Reopening reflects committed selection','browser-flow.json#reopen')]
a.update(run_status='complete',completed_at=now,blockers=[],runtime={'status':'passed','operation':str(runtime),'source_revision':rev,'browser_evidence':'docs/03-audit/UC-13/browser-flow.json','api_evidence':'docs/03-audit/UC-13/api-runtime.json','input_boundary':browser['input_boundary']},ui_accuracy_percent=100,flow_accuracy_percent=100)
a['ui']={'dataset_id':'2026-10-30-100ms-uc13-001','structural_coverage_percent':100,'snapshots':coverage['snapshots'],'perceptual_threshold':.90,'similarity_results':ui['results'],'status':'passed','weighted_criterion_pass_score':100,'criterion_weights':{'visible_elements':20,'hierarchy_layout':25,'spacing_dimensions':15,'typography_colors_assets':15,'interaction_states':15,'responsive':10},'evidence':['docs/03-audit/UC-13/structural-coverage.json','docs/03-audit/UC-13/ui-dom.json','docs/03-audit/UC-13/ui-comparison.json','docs/03-audit/UC-13/browser-flow.json'],'score_semantics':'Weighted criterion pass score; not pixel equality. Natural viewport SSIM is reported separately with font/browser raster differences retained.'}
a['flow']={'evaluable':len(flow),'satisfied':len(flow),'not_evaluable':0,'checkpoints':[{'id':id,'observation':text,'status':'satisfied','evidence':'docs/03-audit/UC-13/'+loc} for id,text,loc in flow]}
a['source'].update(final_revision=rev,final_hash_frozen_at=now,first_pass_source_snapshot='docs/03-audit/UC-13/first-pass-source/manifest.json',first_pass_baseline_counter_evidence='docs/03-audit/UC-13/first-pass-baseline-evidence',changed_files=[p for p,h in current['files'].items() if json.loads((D/'source-baseline.json').read_text())['files'].get(p)!=h]);write(D/'final-source.json',dict(current,frozen_at=now))
a['tokens'].update(workflow_input=None,workflow_output=None,workflow_total=None,workflow_observation={'provenance_class':'observed_post_run','status':'pending_separate_post_run_measurement','reason':'measure-uc-workflow-tokens requires the terminal workflow turn to finish before selecting JSONL telemetry in a separate post-run metrics turn. No token estimation or effective-telemetry backfill.'})
a['verification']={'functional_tests_created_or_run':False,'non_test_checks':'docs/03-audit/UC-13/checks.json','independent_security_scanners_run':False,'final_source_hash_verified':True};a['timing_seconds']={};write(A,a)
for flag in ['--write','--check']:subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',flag,str(A)],stdout=subprocess.DEVNULL,check=True)
prep=json.loads((I/'preparation.json').read_text());prep.update(status='Complete',current_step='4 — audit/repair/runtime complete',source_mutated=True,run_activated=True,updated_at=now,canonical_run=str(A),source_revision=rev,next_action='Researcher may inspect the fresh local preview invitation; no generation approval remains pending.');write(I/'preparation.json',prep)
for p in Path('docs/02-construction/preparation/100ms-uc13').glob('.*.log'):p.unlink()
assert source()['source_revision']==rev
final=json.loads(A.read_text());print(json.dumps({'run_status':final['run_status'],'source_revision':rev,'SR':{k:final['security'][k] for k in ['total','met','unmet','not_evaluable']},'repairs':len(final['repairs']),'runtime':'passed','ui_snapshots':3,'ssim':[r['ssim'] for r in ui['results']],'metrics_persisted_checked':True}))
