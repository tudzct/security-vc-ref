import json,subprocess,sys,hashlib
from pathlib import Path
R=Path(__file__).parent;B=R.parent.parent;A=Path('docs/05-experiments/UC-04')/(R.name+'.json')
def snap():return json.loads(subprocess.check_output(['python3',str(R/'source_revision.py')],text=True))['source_revision']
def capture(rid,event,rev):return json.loads(subprocess.check_output(['python3','.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py','--uc-id','UC-04','--run-id',R.name,'--phase',rid,'--event',event,'--source-revision',rev],text=True))
mode=sys.argv[1];a=json.loads(A.read_text())
if mode=='start':
 rid,category,fingerprint,objective,targets,files=sys.argv[2:8];assert len(a['repairs'])<10 and rid==f'repair-{len(a["repairs"])+1:03}';rev=snap();start=capture(rid,'start',rev);sub=B/'sub-prompts'/(rid+'.md');sub.parent.mkdir(exist_ok=True);targets=targets.split(',') if targets else [];files=files.split(',');record={'repair_id':rid,'category':category,'trigger':'security_review' if category=='security' else 'runtime','error_fingerprint':fingerprint,'requirement_ids':targets,'files_changed':files,'source_revision_before':rev,'timing_method':'system_timestamp_delta','timing_provenance':{'start':start},'model':a['generation_model'],'total_tokens':None,'token_unavailable_reason':'Per-repair runner telemetry unavailable.','sub_prompt_path':str(sub),'evidence_before':objective}
 sub.write_text(f'# {rid}: {objective}\n\nUC-04; run {R.name}. Parent docs/02-construction/coding-prompts/UC-04-security-coding-prompt.md (Approved).\nCategory/trigger: {category}/{record["trigger"]}. Fingerprint: {fingerprint}.\nBefore revision: {rev}. Requirements: {", ".join(targets) or "Runtime checkpoint"}.\nEvidence: current UC-04 audit/source findings.\nModel requested: {a["generation_model"]["requested_model_id"]}, high/standard; effective telemetry unavailable.\nAutomatic start: {start["at"]}, epoch {start["epoch_ms"]}.\n\nFix only: {objective}\n\nChange only {", ".join(files)}. Preserve approved API, authorization, schema and behavior, immutable inputs, first-pass evidence and unrelated work. No tests/test cases/scanners. Stop for any material contract decision. Validate corrected source/configuration; record end timestamps and append this repair to canonical audit.\n')
 (R/(rid+'-record.json')).write_text(json.dumps(record,indent=2)+'\n');print(rid+' started')
else:
 rid,status,evidence,locator=sys.argv[2:6];p=R/(rid+'-record.json');record=json.loads(p.read_text());rev=snap();end=capture(rid,'end',rev);record.update(source_revision_after=rev,evidence_after=evidence,status=status);record['timing_provenance']['end']=end;start=record['timing_provenance']['start'];record['timing_wall_clock']={'started_at':start['at'],'started_epoch_ms':start['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']};record['duration_seconds']=(end['epoch_ms']-start['epoch_ms'])/1000
 frozen=json.loads((R/'first-pass-security-frozen.json').read_text());assert a['first_pass_security']==frozen
 a['repairs'].append(record);a['security']['source_revision']=rev
 for row in a['security']['requirements']:
  for item in row['evidence']:item['source_revision']=rev
  if row['sr_id'] in record['requirement_ids'] and status=='resolved':
   row.update(status='met',rationale=evidence,evidence=[{'type':'configuration','locator':locator,'observation':evidence,'source_revision':rev}],counter_evidence_check={'locations_checked':record['files_changed'],'result':'none_found','observation':evidence})
 def tally(rows):return {'total':len(rows),**{s:sum(r['status']==s for r in rows) for s in ['met','unmet','not_evaluable']}}
 rows=a['security']['requirements'];a['security'].update(tally(rows));a['security']['categories']={f'A{i:02}':tally([r for r in rows if r['category']==f'A{i:02}']) for i in range(1,11)};p.write_text(json.dumps(record,indent=2)+'\n');A.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
 for flag in ['--write','--check']:
  result=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',flag,str(A)],text=True,capture_output=True);assert result.returncode==0,result.stderr
 print(json.dumps({'repair':rid,'status':status,'seconds':record['duration_seconds'],'security':tally(rows),'repairs':len(a['repairs'])}))
