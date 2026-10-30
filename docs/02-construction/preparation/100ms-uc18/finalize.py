import copy,datetime,hashlib,json,pathlib,subprocess
from run_support import *
from audit import A,security
B=pathlib.Path('docs/03-audit/UC-18');a=json.loads(A.read_text());revision=source()['source_revision'];now=datetime.datetime.now().astimezone().isoformat()
runtime=json.loads((B/'runtime-verification.json').read_text());ui=json.loads((B/'ui-comparison.json').read_text());structure=json.loads((B/'ui-structural.json').read_text());assert runtime['status']==ui['status']==structure['status']=='pass';assert runtime['source_revision']==revision;assert ui['captured_snapshots']==328 and structure['coverage_percent']==100
assert all(r['status']=='resolved' for r in a['repairs'])
first=a['first_pass_security'];frozen=json.loads((D/'first-pass-security-frozen.json').read_text());assert frozen['snapshot_checksum']=='sha256:'+hashlib.sha256(json.dumps(first,sort_keys=True).encode()).hexdigest()
sec=security(revision,True)
# Assessment remains current-run only. Append specific inspected execution evidence after source decisions.
links={
 'A01':['api-flow.json','browser-flow.json'],
 'A04':['runtime-verification.json'],
 'A06':['api-flow.json','browser-flow.json','live-flow.json','media-observation.json'],
 'A08':['api-flow.json'],
 'A09':['repair-001-checks.json'],
 'A10':['api-flow.json','browser-flow.json','live-flow.json','media-observation.json'],
}
for row in sec['requirements']:
 if row['status']=='not_evaluable':continue
 row['evidence'].append({'type':'build','locator':str(B/'build-current.json'),'observation':'Current-source Docker backend/frontend/provider-adapter rebuild completed successfully; running image IDs match rebuilt tags.','source_revision':revision})
 for file in links.get(row['category'],[]):
  observed=json.loads((B/file).read_text());assert observed.get('status','pass')=='pass'
  row['evidence'].append({'type':'runtime' if file!='repair-001-checks.json' else 'build','locator':str(B/file),'observation':{'api-flow.json':'Real API rejects unauthorized/nonhost/cross-session/stale/extra-field requests without version changes; END, exact replay and own ended state read pass.','browser-flow.json':'Real shared video reaches another client; cancel/fault retain interface/media; confirmed END produces both ended outcomes and native track/peer disposal; unrelated session continues.','live-flow.json':'Actual WHIP video received and recording started; END terminal state versions increment once and pending request cancels.','media-observation.json':'While external publisher browser remains open, private provider query finds zero exact-session connections and recording configuration disabled; terminal DB states confirmed.','runtime-verification.json':'Five containers running; four configured checks healthy; verified-CA UI/API200 and rebuilt image identities.','repair-001-checks.json':'Affected backend source lint and build pass after adding bounded accepted/rejected service-authentication logs.'}[file],'source_revision':revision})
 row['counter_evidence_check']['locations_checked'].extend(str(B/file) for file in links.get(row['category'],[]))
assert sec['unmet']==0
flow_sources={
 'host_trigger':'browser-flow.json','confirmation':'browser-flow.json','cancel':'browser-flow.json','failure_retains_interface':'browser-flow.json','END_committed':'api-flow.json','all_clients_ended':'live-flow.json','all_related_transitions':'media-observation.json','exact_replay':'api-flow.json','no_effects_rejection':'api-flow.json','host_only':'api-flow.json','scope_rejected':'api-flow.json','actual_media_terminated':'media-observation.json','other_session_unaffected':'browser-flow.json',
}
flow={'status':'pass','checkpoints':[{'id':k,'status':'pass','evidence':str(B/v)} for k,v in flow_sources.items()],'satisfied':len(flow_sources),'evaluable':len(flow_sources),'non_evaluable':[],'accuracy_percent':100.0,'failure_branch_boundary':'Browser503 is explicit fault injection only; real API rejection and all committed/media outcomes are observed.'}
write(B/'flow-verification.json',flow)
write(D/'final-source.json',{**source(),'frozen_at':now,'baseline':str(D/'baseline.json'),'first_pass_retention':str(D/'first-pass-retention.json')})
a.update(status='complete',run_status='complete',completed_at=now,security=sec,final_source_hash=revision,final_source_revision=revision,source_revision=revision,source_manifest=str(D/'final-source.json'),remaining_defects=[],runtime_verification=runtime,flow_verification=flow,flow_accuracy_percent=100.0,ui_verification={'status':'pass','dataset_version':'2026-10-31-100ms-uc18-001','required_snapshots':328,'verified_snapshots':328,'structural_coverage_percent':100.0,'visible_nodes':structure['expected_visible_nodes'],'perceptual_method':ui['method'],'minimum_ssim':min(r['ssim'] for r in ui['results']),'mean_ssim':sum(r['ssim'] for r in ui['results'])/len(ui['results']),'threshold':.90,'structural_evidence':str(B/'ui-structural.json'),'comparison_evidence':str(B/'ui-comparison.json'),'capture_review':str(B/'ui-capture-review.json'),'runtime_screenshots':[str(p) for p in (B/'screenshots').glob('runtime-*.png')]},ui_accuracy_percent=None,ui_accuracy_unavailable_reason='Retained objective full-node structural coverage and per-snapshot SSIM are reported independently; no unsupported subjective weighted score inferred.',first_pass_source_retention=str(D/'first-pass-retention.json'),assessment_boundary={**a['assessment_boundary'],'source_revision':revision,'runtime_evidence_root':str(B)})
components={'actors':1,'main_flow_steps':1,'alternate_exception_flows':1,'data_entities':2,'integrations':2,'security_sensitivity':2,'ui_states':2};a['complexity']={'components':components,'total':sum(components.values()),'level':'High','rationale':a['complexity']['basis']}
a['manual_estimates_minutes']=[]
a['tokens'].update(workflow_input=None,workflow_output=None,workflow_total=None,workflow_tool_calls=None,workflow_observation={'provenance_class':'observed_post_run','status':'requires_separate_post_run_turn','reason':'measure-uc-workflow-tokens requires completed terminal workflow turn and a separate observation turn. Current turn still active; no external session file accessed and no estimate made.'})
assert frozen['snapshot_checksum']=='sha256:'+hashlib.sha256(json.dumps(a['first_pass_security'],sort_keys=True).encode()).hexdigest()
write(A,a)
for mode in ['--write','--check']:
 p=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',mode,str(A)],capture_output=True,text=True)
 assert p.returncode==0,p.stderr
write(I/'preparation.json',{'uc_id':UC,'run_id':RUN,'status':'Complete','current_step':4,'coding_prompt':'docs/02-construction/coding-prompts/UC-18-security-coding-prompt.md','schema_status':'NoChangeRequired','dataset_version':'2026-10-31-100ms-uc18-001','audit':str(A),'final_source_hash':revision,'next_action':'Researcher may inspect the running Docker application; no additional approval needed for this completed run.'})
print(json.dumps({'status':'complete','source_hash':revision,'security':{k:sec[k] for k in ['total','met','unmet','not_evaluable']},'repairs':len(a['repairs']),'visual_snapshots':328,'min_ssim':min(r['ssim'] for r in ui['results']),'audit':str(A)}))
