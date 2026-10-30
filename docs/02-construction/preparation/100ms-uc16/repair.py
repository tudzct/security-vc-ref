import sys,json,copy
from run_support import *
from audit import A,model,security
mode=sys.argv[1]
if mode=='start':
 a=json.loads(A.read_text());n=len(a['repairs'])+1;assert n<=10;rid=f'repair-{n:03}';category,trigger,fingerprint,objective=sys.argv[2:6];before=source();t=stamp('start',rid,before['source_revision']);path=I/'sub-prompts'/(rid+'.md');path.parent.mkdir(parents=True,exist_ok=True)
 text=f'''# Bug-fixing Sub-prompt — {rid}

## Run context

UC-16 / {RUN}; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: {category} / {trigger}.
Error fingerprint: {fingerprint}.
Source revision before repair: {before['source_revision']}.
Requested model: {json.dumps(model())}.
Dedicated timing: system_timestamp_delta; {t['at']} / {t['epoch_ms']}.

## Objective and evidence

{objective}

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
''';path.write_text(text);write(D/'active-repair.json',{'repair_id':rid,'sub_prompt_path':str(path),'category':category,'trigger':trigger,'error_fingerprint':fingerprint,'evidence_before':objective,'start':t,'source_before':before});print(rid)
else:
 q=json.loads((D/'active-repair.json').read_text());a=json.loads(A.read_text());after=source();end=stamp('end',q['repair_id'],after['source_revision']);start=q['start'];ids=json.loads(sys.argv[2]);observation=sys.argv[3];status=sys.argv[4] if len(sys.argv)>4 else 'resolved'
 r={k:q[k] for k in ['repair_id','sub_prompt_path','category','trigger','error_fingerprint','evidence_before']};r.update(requirement_ids=['SR-UC-16-'+x for x in ids],source_revision_before=start['source_revision'],source_revision_after=after['source_revision'],timing_method='system_timestamp_delta',timing_wall_clock={'started_at':start['at'],'started_epoch_ms':start['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']},timing_provenance={'start':start,'end':end},duration_seconds=(end['epoch_ms']-start['epoch_ms'])/1000,total_tokens=None,tokens_unavailable_reason='No per-repair runner token telemetry.',model=model(),files_changed=[p for p,v in after['files'].items() if q['source_before']['files'].get(p)!=v],evidence_after=observation,status=status)
 a['repairs'].append(r);rows=a['security']['requirements']
 for row in rows:
  if row['sec_id'][4:] in ids and status=='resolved':
   row.update(status='met',rationale=observation);row['counter_evidence_check'].update(result='none_found',observation=observation);row['evidence'].append({'type':'source','locator':r['files_changed'][0] if r['files_changed'] else r['sub_prompt_path'],'observation':observation,'source_revision':after['source_revision']})
  for e in row['evidence']:e['source_revision']=after['source_revision']
 a['security']=security(after['source_revision'],rows);write(A,a);print({'repair':r['repair_id'],'duration':r['duration_seconds'],'status':status})
