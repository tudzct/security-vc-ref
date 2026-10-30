"""Append one authorized evidenced repair and validate canonical metrics; never rescore first pass."""
from pathlib import Path
import subprocess,json,sys
repair_id,category,trigger,fingerprint,evidence,changed=sys.argv[1:]
b=Path('docs/02-construction/implementation/UC-09/runs/100ms-uc09-20261029-01-r1');path=Path('docs/05-experiments/UC-09')/(b.name+'.json');audit=json.loads(path.read_text());assert len(audit['repairs'])<10 and not any(r['repair_id']==repair_id for r in audit['repairs']);timing_path=b/(repair_id+'-timing.json');timing=json.loads(timing_path.read_text());revision=subprocess.check_output(['python3','docs/03-audit/UC-09/source_revision.py'],text=True).strip()
end=json.loads(subprocess.check_output(['python3','.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py','--uc-id','UC-09','--run-id',b.name,'--phase',repair_id,'--event','end','--source-revision',revision],text=True));timing['end']=end;timing_path.write_text(json.dumps(timing,indent=2)+'\n');start=timing['start'];duration=(end['epoch_ms']-start['epoch_ms'])/1000
record={'repair_id':repair_id,'sub_prompt_path':'docs/02-construction/implementation/UC-09/sub-prompts/'+repair_id+'.md','category':category,'trigger':trigger,'error_fingerprint':fingerprint,'requirement_ids':[],'source_revision_before':start['source_revision'],'source_revision_after':revision,'timing_method':'system_timestamp_delta','timing_wall_clock':{'started_at':start['at'],'started_epoch_ms':start['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']},'timing_provenance':timing,'duration_seconds':duration,'total_tokens':None,'model':audit['generation_model'],'files_changed':changed.split(','),'evidence_before':evidence,'evidence_after':f'docs/03-audit/UC-09/{repair_id}-build.json','status':'resolved'}
comparison=Path(f'docs/03-audit/UC-09/{repair_id}-comparison.json')
if comparison.exists(): record['validation_evidence']=[record['evidence_after'],str(comparison)];record['evidence_after']=str(comparison)
audit['repairs'].append(record);audit['security']['source_revision']=revision
for row in audit['security']['requirements']:
 for item in row['evidence']:item['source_revision']=revision
assert audit['first_pass_security']==json.loads((b/'first-pass-security-frozen.json').read_text())
audit['run_status']='runtime_pending';path.write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n');(b/(repair_id+'-record.json')).write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
for mode in ['--write','--check']:
 r=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',mode,str(path)],capture_output=True,text=True);assert r.returncode==0,r.stderr
print(json.dumps({'repair':repair_id,'duration_seconds':duration,'source_revision':revision,'first_pass_unchanged':True}))
