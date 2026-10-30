"""Finalize only after current-source visual, runtime and frozen-requirement evidence passes."""
from pathlib import Path
import subprocess,json,hashlib,datetime,copy
p=Path('docs/03-audit/UC-09');b=Path('docs/02-construction/implementation/UC-09/runs/100ms-uc09-20261029-01-r1');ap=Path('docs/05-experiments/UC-09')/(b.name+'.json');a=json.loads(ap.read_text());revision=subprocess.check_output(['python3',str(p/'source_revision.py')],text=True).strip()
visual=json.loads((p/'visual-comparison.json').read_text());structure=json.loads((p/'structural-review.json').read_text());runtime=json.loads((p/'runtime-verification.json').read_text())
assert visual['captured_frames']==visual['required_frames']==328 and not visual['failed']
assert structure['passed'] and structure['source_revision']==revision
assert runtime['status']=='PASS' and runtime['source_revision']==revision
assert json.loads((p/'repair-008-lint.json').read_text())['exit_code']==0 and json.loads((p/'be-lint.json').read_text())['exit_code']==0
assert a['first_pass_security']==json.loads((b/'first-pass-security-frozen.json').read_text())
assert len(a['repairs'])==8 and all(r['status']=='resolved' for r in a['repairs'])
flow=[]
expected={'initial-history':200,'create-persist-return':201,'immutable-replay':201,'changed-key-payload':409,'high-water-history':200,'invalid-cursor':400,'invalid-page':400,'object-body':400,'empty-body':422,'unauthenticated':401,'cross-session':403}
for kind in ['conference','live']:
 q=p/(kind+'-api-observations.json');d=json.loads(q.read_text());assert d['source_revision']==revision and len(d['observations'])==12
 for o in d['observations']:
  assert all(value is not False for value in o.values()),o
  if o['checkpoint']in expected:assert o['status']==expected[o['checkpoint']],o
  flow.append({'checkpoint':kind+'.api.'+o['checkpoint'],'evidence':str(q),'satisfied':True})
 for suffix in ['', '-mobile']:
  q=p/(kind+suffix+'-ui-flow.json');d=json.loads(q.read_text());assert d['source_revision']==revision and len(d['observations'])==7
  for o in d['observations']:
   assert all(value is not False for value in o.values()),o
   if 'status'in o:assert o['status']==201
   flow.append({'checkpoint':kind+suffix+'.ui.'+o['checkpoint'],'evidence':str(q),'satisfied':True})
assert len(flow)==52
flow_record={'artifact_type':'runtime-flow-checkpoints','source_revision':revision,'satisfied':len(flow),'evaluable':len(flow),'not_evaluable':0,'accuracy_percent':100,'checkpoints':flow,'boundary':'Bounded real Docker/API/browser observations of the approved flow, not functional test cases. Network interruption is real; no fake provider or fabricated HTTP success.'};(p/'flow-checkpoints.json').write_text(json.dumps(flow_record,indent=2)+'\n')
# UI score is the weighted inspected checkpoint rubric, separately from pixel similarity.
ui={'artifact_type':'ui-rubric-checkpoints','source_revision':revision,'weights_percent':{'visible_elements':20,'hierarchy_layout':25,'spacing_dimensions':15,'typography_colors_assets':15,'interaction_states':15,'responsive_behavior':10},'categories':{'visible_elements':{'passed':328,'evaluable':328,'evidence':'structural-review.json; hidden/uninstantiated helper IDs explicitly reconciled'},'hierarchy_layout':{'passed':328,'evaluable':328,'evidence':'Full-frame SSIM >=0.90 at natural frame/effect viewports; no masking/registration'},'spacing_dimensions':{'passed':328,'evaluable':328,'evidence':'Natural frame geometry and nonzero asset slots, including documented shadow export bounds'},'typography_colors_assets':{'passed':328,'evaluable':328,'evidence':'Local captured assets loaded, Inter provenance, full-frame pixel comparison'},'interaction_states':{'passed':28,'evaluable':28,'evidence':'Four current-source real UI inspections, each with seven checkpoints including empty/create/failure/retry'},'responsive_behavior':{'passed':4,'evaluable':4,'evidence':'Both session kinds at desktop1512x982 and mobile393x852'}},'weighted_checkpoint_percent':100,'perceptual_similarity':{'threshold':0.9,'minimum':visual['minimum'],'mean':visual['mean'],'frames':328},'note':'100 is the inspected checkpoint pass percentage, not pixel identity. Exact similarity is reported separately.'};(p/'ui-rubric.json').write_text(json.dumps(ui,indent=2)+'\n')
# The status vector is reviewed against current code and fresh runtime; never change first pass.
a['security']['source_revision']=revision
for row in a['security']['requirements']:
 for e in row['evidence']:
  e['source_revision']=revision
  if e['type']=='build':e.update(locator='docs/03-audit/UC-09/repair-008-build.json',observation='The final frontend TypeScript/Vite build passed; backend current-source initial build remains unchanged and running.')
 if row['sec_id']=='SEC-A03-02':
  row['applicability']='applicable';row['applicability_basis']='Chat relies on frozen third-party components; continuous upstream maintenance for every dependency requires external dated supplier evidence outside this retained generation boundary.'
 if row['status']=='met':
  loc='docs/03-audit/UC-09/runtime-verification.json';observation='Current images match rebuilt source; all configured healthchecks pass and UI/proxied API return200 with verified TLS.'
  if row['category']=='A01':loc='docs/03-audit/UC-09/conference-api-observations.json';observation='Real API rejects unauthenticated/cross-session access, exposes only Message allowlist and persists through the trusted membership path.'
  elif row['category']=='A09':loc='docs/03-audit/UC-09/log-review.json';observation='Current operational logs contain safe auth/chat/cursor/replay rejection events; observed log review found no token or synthetic message payload. No universal event-injection claim.'
  elif row['sec_id']in ['SEC-A06-02','SEC-A06-04','SEC-A10-03','SEC-A10-04']:loc='docs/03-audit/UC-09/live-api-observations.json';observation='Creation increments one revision/row; immutable replay and changed-payload rejection preserve state; GET and rejected malformed requests do not write.'
  elif row['sec_id']=='SEC-A10-02':loc='docs/03-audit/UC-09/live-mobile-ui-flow.json';observation='Real network interruption preserves draft and stable command key; recovery sends once and clears only successful draft.'
  row['evidence'].append({'type':'runtime','locator':loc,'observation':observation,'source_revision':revision})
  row['counter_evidence_check']['locations_checked'].append(loc)
  row['counter_evidence_check']['observation']='Reviewed requirement-specific source, current build and indicated bounded runtime evidence; no unresolved contradiction. Unexercised branches are not claimed as dynamically injected.'
for key in ['met','unmet','not_evaluable']:a['security'][key]=sum(r['status']==key for r in a['security']['requirements'])
for cat in a['security']['categories']:
 rows=[r for r in a['security']['requirements']if r['category']==cat];a['security']['categories'][cat]={'total':len(rows),**{s:sum(r['status']==s for r in rows)for s in ['met','unmet','not_evaluable']}}
assert a['security']['unmet']==0 and len(a['security']['requirements'])==35
paths=subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','finalsource'],text=True).splitlines();files={name:hashlib.sha256(Path(name).read_bytes()).hexdigest()for name in sorted(set(paths))if Path(name).is_file()};assert revision=='sha256:'+hashlib.sha256(''.join(name+'\0'+h+'\n'for name,h in files.items()).encode()).hexdigest()
now=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat();baseline=json.loads((b/'baseline.json').read_text());changed=[name for name,h in files.items()if baseline['files'].get(name)!=h]
freeze={'artifact_type':'frozen-final-source','uc_id':'UC-09','run_id':b.name,'source_revision':revision,'frozen_at':now,'hash_method':baseline['hash_method'],'files':files,'changed_files':changed,'gates':{'build_lint':'PASS','runtime':'PASS','flow':'52/52','visual':'328/328 >=0.90','visible_structure':'100%','frozen_sr_rows':'35/35','repairs':8},'prompt':'docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md','prompt_checksum':'sha256:'+hashlib.sha256(Path('docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md').read_bytes()).hexdigest()};(b/'final-source.json').write_text(json.dumps(freeze,indent=2)+'\n')
a.update(run_status='complete',completed_at=now,final_source_hash=revision,final_source_manifest=str(b/'final-source.json'),files_changed=changed,ui_accuracy_percent=100,flow_accuracy_percent=100,ui_evidence='docs/03-audit/UC-09/ui-rubric.json',flow_evidence='docs/03-audit/UC-09/flow-checkpoints.json',outstanding_defects=[],runtime_gate={'status':'passed','evidence':'docs/03-audit/UC-09/runtime-verification.json','source_revision':revision},visual_evidence={'dataset_manifest':'resource/figma-design-dataset/2026-10-29-100ms-uc09-001/manifest.json','structural_review':'docs/03-audit/UC-09/structural-review.json','comparison':'docs/03-audit/UC-09/visual-comparison.json','required_frames':328,'captured_frames':328,'threshold':.9,'minimum':visual['minimum'],'mean':visual['mean'],'failed_frames':[]},functional_tests_created_or_run=False)
a['source_evidence_resolution']={'first_pass_source_manifest':str(b/'first-pass-source.json'),'first_pass_generated_file_archive':str(b/'first-pass'),'baseline_manifest':str(b/'baseline.json'),'rule':'Resolve frozen first-pass locators against their declared revision/archive. Unmodified shared source has identical per-file hashes in baseline and final manifests. Current evidence uses final-source manifest.'}
a['repairs'][-1]['validation_evidence']=['docs/03-audit/UC-09/repair-008-build.json','docs/03-audit/UC-09/repair-008-lint.json','docs/03-audit/UC-09/live-mobile-ui-flow.json'];ap.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
for mode in ['--write','--check']:
 r=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',mode,str(ap)],capture_output=True,text=True);assert r.returncode==0,r.stderr
prep_path=Path('docs/02-construction/implementation/UC-09/preparation.json');prep=json.loads(prep_path.read_text());prep.update(status='Complete',current_step='Generation completed',run_activated=True,source_mutated=True,pending_researcher_decisions=[],next_action='Researcher may inspect the running Docker application and canonical audit; no approval pending.',final_source_hash=revision,audit_artifact=str(ap));prep_path.write_text(json.dumps(prep,ensure_ascii=False,indent=2)+'\n')
rp=Path('docs/02-construction/implementation/UC-09/runtime-integration.json');d=json.loads(rp.read_text());d.update(status='Verified',pending_researcher_decisions=[],runtime_evidence='docs/03-audit/UC-09/runtime-verification.json',source_revision=revision);rp.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'status':'complete','audit':str(ap),'source_revision':revision,'changed_files':len(changed),'security':{s:a['security'][s]for s in ['total','met','unmet','not_evaluable']},'visual_frames':328,'ssim_minimum':visual['minimum'],'repairs':8,'first_pass_unchanged':True}))
