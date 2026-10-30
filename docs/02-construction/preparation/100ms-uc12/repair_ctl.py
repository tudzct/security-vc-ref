"""Append one bounded repair with immutable first-pass verification."""
import copy, hashlib, json, subprocess, sys
from pathlib import Path
from run_support import D,I,RUN,UC,source,stamp,write
A=Path('docs/05-experiments/UC-12')/(RUN+'.json')
def check_first(a):
 assert a['first_pass_security_integrity']=='sha256:'+hashlib.sha256(json.dumps(a['first_pass_security'],sort_keys=True,separators=(',',':')).encode()).hexdigest()
def calculate():
 for mode in ['--write','--check']:
  result=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',mode,str(A)],capture_output=True,text=True)
  assert result.returncode==0,result.stderr
if sys.argv[1]=='begin':
 a=json.loads(A.read_text());check_first(a);assert len(a['repairs'])<10 and not (D/'pending-repair.json').exists()
 spec=json.loads(sys.argv[2]);rid='repair-'+str(len(a['repairs'])+1).zfill(3);s=source();start=stamp('start',rid,s['source_revision']);p=I/'sub-prompts'/(rid+'.md');p.parent.mkdir(exist_ok=True)
 record={'repair_id':rid,'sub_prompt_path':str(p),'category':spec['category'],'trigger':spec['trigger'],'error_fingerprint':spec['fingerprint'],'requirement_ids':spec.get('requirement_ids',[]),'source_revision_before':s['source_revision'],'timing_method':'system_timestamp_delta','timing_provenance':{'start':start},'model':copy.deepcopy(a['generation_model']),'files_changed':spec['files'],'evidence_before':spec['evidence'],'objective':spec['objective']}
 p.write_text('# '+rid+' — UC-12 bounded repair\n\n## Run context\n\nParent: docs/02-construction/coding-prompts/UC-12-security-coding-prompt.md\nRun: '+RUN+'\nCategory / trigger: '+spec['category']+' / '+spec['trigger']+'\nRequested model: gpt-6.1-sol / high / standard. Effective snapshot/effort and token telemetry unavailable.\nSource before: '+s['source_revision']+'\nFingerprint: '+spec['fingerprint']+'\nEvidence: '+spec['evidence']+'\nAutomatic start: '+start['at']+' / '+str(start['epoch_ms'])+'\n\n## Objective\n\n'+spec['objective']+'\n\n## Boundaries\n\nApply the smallest correction for this evidenced defect. Preserve approved API, ownership, schema, business behavior, security controls and unrelated source. Do not create or run tests/test cases. Re-run only relevant non-test checks; capture end timing and append repair telemetry before reassessment.\n')
 write(D/'pending-repair.json',record);print(json.dumps({'repair':rid,'started_at':start['at']}))
elif sys.argv[1]=='end':
 a=json.loads(A.read_text());check_first(a);r=json.loads((D/'pending-repair.json').read_text());s=source();end=stamp('end',r['repair_id'],s['source_revision']);start=r['timing_provenance']['start'];r.update(source_revision_after=s['source_revision'],timing_wall_clock={'started_at':start['at'],'started_epoch_ms':start['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']},duration_seconds=(end['epoch_ms']-start['epoch_ms'])/1000,total_tokens=None,token_unavailable_reason='Runner exposes no per-repair token telemetry.',evidence_after=sys.argv[2],status=sys.argv[3] if len(sys.argv)>3 else 'resolved');r['timing_provenance']['end']=end;a['repairs'].append(r)
 for row in a['security']['requirements']:
  for item in row['evidence']:item['source_revision']=s['source_revision']
 a['security']['source_revision']=s['source_revision'];a['run_status']='repair_required';a['open_defects']=[d for d in a['open_defects'] if d['fingerprint']!=r['error_fingerprint'] or r['status']!='resolved'];write(A,a);calculate();(D/'pending-repair.json').unlink();print(json.dumps({'repair':r['repair_id'],'status':r['status'],'duration_seconds':r['duration_seconds'],'first_pass_preserved':True}))
