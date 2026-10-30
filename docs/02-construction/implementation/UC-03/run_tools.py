"""UC-03 evidence/timing bookkeeping only; no functional tests or source mutation."""
import json,hashlib,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4]
UC=ROOT/'docs/02-construction/implementation/UC-03';RUN='100ms-uc03-20261028-01-r1';D=UC/'runs'/RUN
AUDIT=ROOT/'docs/05-experiments/UC-03'/f'{RUN}.json'
def source():
 files=subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','finalsource'],cwd=ROOT,text=True).splitlines()
 m={p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in sorted(set(files)) if(ROOT/p).is_file()}
 return 'sha256:'+hashlib.sha256(json.dumps(m,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def stamp(phase,event,rev):
 return json.loads(subprocess.check_output(['python3',str(ROOT/'.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py'),'--uc-id','UC-03','--run-id',RUN,'--phase',phase,'--event',event,'--source-revision',rev],text=True))
def save(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def calc():
 for mode in ['--write','--check']:
  r=subprocess.run(['python3',str(ROOT/'.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py'),mode,str(AUDIT)],capture_output=True,text=True)
  if r.returncode:raise RuntimeError(r.stderr[-2000:])
def begin(category,trigger,fingerprint,task,files,ids):
 a=json.load(open(AUDIT));assert len(a['repairs'])<10;rid=f"repair-{len(a['repairs'])+1:03}";p=UC/'sub-prompts'/f'{rid}.md';p.parent.mkdir(exist_ok=True)
 rev=source();start=stamp(rid,'start',rev)
 p.write_text(f'''---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: {RUN}
repair_id: {rid}
category: {category}
trigger: {trigger}
error_fingerprint: {fingerprint}
source_revision_before: {rev}
status: Executing
---

# {rid}

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/{RUN}.json.

Evidence and bounded objective: {task}

Allowed files: {', '.join(files)}.
Affected requirements: {', '.join(ids) if ids else 'Technical/flow prerequisite; no frozen catalog modification.'}

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
''')
 save(D/'active-repair.json',dict(repair_id=rid,sub_prompt_path=str(p.relative_to(ROOT)),category=category,trigger=trigger,error_fingerprint=fingerprint,task=task,files_changed=files,requirement_ids=ids,source_revision_before=rev,start=start));print(rid)
def end(evidence,status):
 r=json.load(open(D/'active-repair.json'));rev=source();end=stamp(r['repair_id'],'end',rev);a=json.load(open(AUDIT));assert len(a['repairs'])<10 and not any(x['repair_id']==r['repair_id']for x in a['repairs'])
 record={k:r[k]for k in ['repair_id','sub_prompt_path','category','trigger','error_fingerprint','files_changed','requirement_ids','source_revision_before']};record.update(source_revision_after=rev,timing_method='system_timestamp_delta',timing_wall_clock={'started_at':r['start']['at'],'started_epoch_ms':r['start']['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']},timing_provenance={'start':r['start'],'end':end},duration_seconds=(end['epoch_ms']-r['start']['epoch_ms'])/1000,total_tokens=None,token_unavailable_reason='Runtime model-token telemetry not exposed.',model=a['generation_model'],evidence_before=r['task'],evidence_after=evidence,status=status)
 a['repairs'].append(record);a['security']['source_revision']=rev
 for row in a['security']['requirements']:
  for item in row['evidence']:
   # Source locators remain inspectable in current source; historical first-pass rows are untouched.
   item['source_revision']=rev
 a['run_status']='repair_required';save(AUDIT,a);save(D/(r['repair_id']+'-record.json'),record);calc();print(json.dumps({'repair':r['repair_id'],'status':status,'seconds':record['duration_seconds'],'count':len(a['repairs'])}))
if __name__=='__main__':
 if sys.argv[1]=='begin':begin(sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5],json.loads(sys.argv[6]),json.loads(sys.argv[7])if len(sys.argv)>7 else [])
 elif sys.argv[1]=='end':end(sys.argv[2],sys.argv[3]if len(sys.argv)>3 else 'resolved')
 elif sys.argv[1]=='hash':print(source())
 elif sys.argv[1]=='calc':calc();print('metrics write/check passed')
