import sys,json,hashlib,subprocess
from pathlib import Path
from run_support import UC,RUN,I,D,source,stamp,write
from audit import A,rows,security
mode=sys.argv[1];a=json.loads(A.read_text())
if mode=='start':
 assert len(a['repairs'])<10
 assert json.loads((D/'first-pass-security-frozen.json').read_text())==a['first_pass_security']
 rid='repair-'+str(len(a['repairs'])+1).zfill(3);category,trigger,fingerprint,evidence=sys.argv[2:6];reqs=sys.argv[6:]
 before=source();start=stamp('start',phase=rid,revision=before['source_revision']);p=I/'sub-prompts'/(rid+'.md');p.parent.mkdir(exist_ok=True)
 p.write_text(f'''---
artifact_type: bug-fixing-sub-prompt
uc_id: {UC}
run_id: {RUN}
repair_id: {rid}
category: {category}
trigger: {trigger}
error_fingerprint: {fingerprint}
source_revision_before: {before['source_revision']}
---

# {rid}

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: {evidence}

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: {', '.join(reqs) or 'Technical/flow/UI correction; no new SR.'}

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
''')
 write(D/'pending-repair.json',{'repair_id':rid,'sub_prompt_path':str(p),'category':category,'trigger':trigger,'error_fingerprint':fingerprint,'requirement_ids':reqs,'evidence_before':evidence,'before':before,'start':start});print(rid)
else:
 pending=json.loads((D/'pending-repair.json').read_text());status,evidence=sys.argv[2:4];controls=sys.argv[4:];after=source();end=stamp('end',phase=pending['repair_id'],revision=after['source_revision']);s=pending['start'];before=pending['before'];c=json.loads(Path('docs/05-experiments/configurations/100ms-uc13-20261030-01.json').read_text());model={k:v for k,v in c['runs'][0].items() if k.startswith('requested_')};model.update(effective_model_id=None,effective_snapshot=None,effective_reasoning_effort=None,unavailable_reason='Not exposed by runner')
 record={k:v for k,v in pending.items() if k not in ['before','start']};record.update(status=status,evidence_after=evidence,source_revision_before=before['source_revision'],source_revision_after=after['source_revision'],files_changed=[p for p,h in after['files'].items() if before['files'].get(p)!=h],timing_method='system_timestamp_delta',timing_wall_clock={'started_at':s['at'],'started_epoch_ms':s['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']},timing_provenance={'start':s,'end':end},duration_seconds=(end['epoch_ms']-s['epoch_ms'])/1000,model=model,total_tokens=None)
 a['repairs'].append(record);fixed=set(a.get('resolved_controls',[]));fixed.update(controls);a['resolved_controls']=sorted(fixed);a['security']=security(after['source_revision'],rows(after['source_revision'],inventory_fixed='inventory' in fixed,logging_fixed='logging' in fixed,compile_fixed='compile' in fixed));a['timing_seconds']={};a['run_status']='repair_required';write(A,a);write(D/(pending['repair_id']+'-source.json'),after);(D/'pending-repair.json').unlink()
 for flag in ['--write','--check']:subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',flag,str(A)],stdout=subprocess.DEVNULL,check=True)
 print(json.dumps({'repair':record['repair_id'],'status':status,'seconds':record['duration_seconds'],'security':{k:a['security'][k] for k in ['met','unmet','not_evaluable']}}))
