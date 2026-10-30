"""Capture bounded repair provenance; never executes source changes or tests."""
import sys,json,hashlib,subprocess,copy
from pathlib import Path
rd=Path(__file__).parent
repo=next(p for p in rd.parents if (p/'PROJECT_CONTEXT.md').is_file())
run=rd.name
metrics=repo/'docs/05-experiments/UC-02'/f'{run}.json'

def source():
 files={}
 for f in sorted((repo/'finalsource').rglob('*')):
  if not f.is_file() or any(part in ('node_modules','dist','.git','coverage') for part in f.relative_to(repo).parts) or f.name.startswith('.env') or f.suffix=='.tsbuildinfo':continue
  files[str(f.relative_to(repo))]=hashlib.sha256(f.read_bytes()).hexdigest()
 return 'sha256:'+hashlib.sha256(json.dumps(files,sort_keys=True,separators=(',',':')).encode()).hexdigest(),files

def stamp(repair,event,rev):
 return json.loads(subprocess.check_output(['python3',str(repo/'.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py'),'--uc-id','UC-02','--run-id',run,'--phase',repair,'--event',event,'--source-revision',rev]))

def calculate():
 for flag in ('--write','--check'):
  result=subprocess.run(['python3',str(repo/'.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py'),flag,str(metrics)],capture_output=True,text=True)
  if result.returncode:raise RuntimeError(result.stderr[:1600])

mode=sys.argv[1]
data=json.loads(metrics.read_text())
if mode=='begin':
 category,trigger,fingerprint,objective,evidence=sys.argv[2:7]
 assert len(data['repairs'])<10
 frozen=json.loads((rd/'first-pass-security-frozen.json').read_text());assert data['first_pass_security']==frozen
 repair=f'repair-{len(data["repairs"])+1:03}'
 rev,files=source();start=stamp(repair,'start',rev)
 p=repo/'docs/02-construction/implementation/UC-02/sub-prompts'/f'{repair}.md';p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists()
 reqs=sys.argv[7:]
 p.write_text(f'''# {repair}: {objective}

- UC/run: UC-02 / {run}
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: {category}/{trigger}
- Error fingerprint: {fingerprint}
- Evidence: {evidence}
- Requirement IDs: {', '.join(reqs) or 'technical/flow only'}
- Source before: {rev}
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: {start['at']} / {start['epoch_ms']}
- Timing method: system_timestamp_delta

## Objective

{objective}

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
''')
 record={'repair_id':repair,'sub_prompt_path':str(p.relative_to(repo)),'category':category,'trigger':trigger,'error_fingerprint':fingerprint,'requirement_ids':reqs,'source_revision_before':rev,'timing_method':'system_timestamp_delta','timing_provenance':{'start':start},'model':copy.deepcopy(data['generation_model']),'evidence_before':evidence,'total_tokens':None,'token_telemetry_reason':'Not exposed by runner.'}
 (rd/'pending-repair.json').write_text(json.dumps({'record':record,'files_before':files},indent=2)+'\n');print(repair)
elif mode=='finish':
 pending=json.loads((rd/'pending-repair.json').read_text());record=pending['record'];rev,files=source();end=stamp(record['repair_id'],'end',rev);start=record['timing_provenance']['start'];record.update({'source_revision_after':rev,'timing_wall_clock':{'started_at':start['at'],'started_epoch_ms':start['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']},'duration_seconds':(end['epoch_ms']-start['epoch_ms'])/1000,'files_changed':[k for k in set(files)|set(pending['files_before']) if files.get(k)!=pending['files_before'].get(k)],'evidence_after':sys.argv[3],'status':sys.argv[2]});record['timing_provenance']['end']=end
 data['repairs'].append(record);data['security']['source_revision']=rev
 for row in data['security']['requirements']:
  for item in row['evidence']:item['source_revision']=rev
 updates=json.loads(sys.argv[4]) if len(sys.argv)>4 else {}
 for row in data['security']['requirements']:
  if row['sec_id'] in updates:
   update=updates[row['sec_id']];row['status']=update['status'];row['rationale']=update['rationale'];row['counter_evidence_check']['result']='none_found' if row['status']=='met' else 'contradiction_found';row['counter_evidence_check']['observation']=update['rationale'];row['evidence'].append({'type':'source','locator':update['locator'],'observation':update['rationale'],'source_revision':rev})
 for key in ['met','unmet','not_evaluable']:data['security'][key]=sum(x['status']==key for x in data['security']['requirements'])
 for cat in data['security']['categories']:
  data['security']['categories'][cat]={key:sum(x['category']==cat and (key=='total' or x['status']==key) for x in data['security']['requirements']) for key in ['total','met','unmet','not_evaluable']}
 assert data['first_pass_security']==json.loads((rd/'first-pass-security-frozen.json').read_text())
 metrics.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');(rd/f'{record["repair_id"]}-record.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n');(rd/'current-source.json').write_text(json.dumps({'source_revision':rev,'files':files},indent=2)+'\n');(rd/'pending-repair.json').unlink();calculate();print(json.dumps({'repair':record['repair_id'],'status':record['status'],'seconds':record['duration_seconds'],'source_revision':rev}))
