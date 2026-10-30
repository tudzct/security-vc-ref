"""Append current-run repair telemetry without changing frozen first-pass results."""
import json,hashlib,subprocess,os,sys
from pathlib import Path
run=Path(__file__).parent; ap=Path('docs/05-experiments/UC-06')/(run.name+'.json')
plan=json.loads(Path(sys.argv[1]).read_text()); rid=plan['repair_id']; a=json.loads(ap.read_text()); frozen=json.dumps(a['first_pass_security'],sort_keys=True); assert len(a['repairs'])<10 and not any(r['repair_id']==rid for r in a['repairs'])
files=subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','--','finalsource'],text=True).splitlines(); hashes={p:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in sorted(set(files)) if Path(p).is_file()}; rev='sha256:'+hashlib.sha256(json.dumps(hashes,sort_keys=True,separators=(',',':')).encode()).hexdigest(); s=json.loads((run/(rid+'-start.json')).read_text()); e=json.loads(subprocess.check_output(['python3','.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py','--uc-id','UC-06','--run-id',run.name,'--phase',rid,'--event','end','--source-revision',rev],env=dict(os.environ,TZ='Asia/Ho_Chi_Minh'),text=True)); (run/(rid+'-end.json')).write_text(json.dumps(e,indent=2)+'\n')
record={**plan,'sub_prompt_path':'docs/02-construction/implementation/UC-06/sub-prompts/'+rid+'.md','source_revision_before':s['source_revision'],'source_revision_after':rev,'timing_method':'system_timestamp_delta','timing_wall_clock':{'started_at':s['at'],'started_epoch_ms':s['epoch_ms'],'ended_at':e['at'],'ended_epoch_ms':e['epoch_ms']},'timing_provenance':{'start':s,'end':e},'duration_seconds':(e['epoch_ms']-s['epoch_ms'])/1000,'total_tokens':None,'model':a['generation_model']}
a['repairs'].append(record); a['security']['source_revision']=rev
for row in a['security']['requirements']:
 for item in row['evidence']: item['source_revision']=rev
assert json.dumps(a['first_pass_security'],sort_keys=True)==frozen
ap.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n'); (run/'current-source.json').write_text(json.dumps({'revision':rev,'files':hashes},indent=2)+'\n')
for mode in ['--write','--check']:
 r=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',mode,str(ap)],capture_output=True,text=True)
 if r.returncode: raise SystemExit(r.stderr)
print(json.dumps({'repair':rid,'status':record['status'],'duration_seconds':record['duration_seconds'],'source_revision':rev}))
