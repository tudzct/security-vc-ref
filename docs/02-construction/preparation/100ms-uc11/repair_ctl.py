"""Bounded current-run repair receipts; never change frozen first-pass assessments."""
import hashlib
import json
import runpy
import subprocess
import sys
from pathlib import Path
s = runpy.run_path('docs/02-construction/preparation/100ms-uc11/run_support.py')
OUT = Path('docs/05-experiments/UC-11') / (s['RUN'] + '.json')
audit = json.loads(OUT.read_text())
mode, rid = sys.argv[1:3]
if mode == 'begin':
    category, trigger, fingerprint, objective, evidence = sys.argv[3:8]
    assert len(audit['repairs']) < 10 and rid == 'repair-' + str(len(audit['repairs']) + 1).zfill(3)
    receipt = json.loads((s['D'] / 'run-activation.json').read_text())
    assert s['sha'](receipt['configuration_artifact']) == receipt['configuration_checksum']
    source = s['source'](); start = s['stamp']('start', rid, source['source_revision'])
    path = s['I'] / 'sub-prompts' / (rid + '.md')
    sr = [x for x in sys.argv[8:] if x.startswith('SR-')]
    text = '# ' + rid + ' — UC-11\n\n## Run context\n\n'
    text += '\n'.join('- ' + k + ': ' + v for k, v in {'Use case': 'UC-11 Share Presentation Content', 'Parent': 'docs/02-construction/coding-prompts/UC-11-security-coding-prompt.md (Approved)', 'Run': s['RUN'], 'Category / trigger': category + ' / ' + trigger, 'Requested model': 'gpt-6.1-sol / high / standard; effective model/snapshot unavailable from runner', 'Evidence': evidence, 'Error fingerprint': fingerprint, 'Affected SRs': ', '.join(sr) or 'No direct security scoring objective', 'Before revision': source['source_revision'], 'Automatic start': start['at'] + ' / ' + str(start['epoch_ms']), 'Timing': 'system_timestamp_delta'}.items())
    text += '\n\n## Objective\n\n' + objective + '\n\n## Mandatory boundaries\n\nFix only this evidenced defect. Preserve approved UC/API/schema/ownership/authorization, unrelated source and frozen dataset. No dependency or feature expansion. Do not weaken validation or security to hide errors. Do not create or run tests or test cases. Rerun the exposing non-test build/lint/runtime check and record its bounded evidence.\n\n## Completion\n\nRecord source revision, changed files, dedicated end timestamp, outcome and audit append. Preserve immutable first_pass_security and count this invocation against the ten-repair cap.\n'
    s['write'](s['D']/(rid+'-start.json'), {'source': source, 'timestamp': start, 'category': category, 'trigger': trigger, 'fingerprint': fingerprint, 'objective': objective, 'evidence': evidence, 'sr_ids': sr, 'first_pass_digest': hashlib.sha256(json.dumps(audit['first_pass_security'],sort_keys=True).encode()).hexdigest()})
    path.parent.mkdir(parents=True, exist_ok=True);path.write_text(text)
    print(json.dumps({'repair':rid,'start':start['at'],'source_revision':source['source_revision']}))
else:
    evidence, status = sys.argv[3:5]
    before=json.loads((s['D']/(rid+'-start.json')).read_text());assert hashlib.sha256(json.dumps(audit['first_pass_security'],sort_keys=True).encode()).hexdigest()==before['first_pass_digest']
    source=s['source']();end=s['stamp']('end',rid,source['source_revision']);start=before['timestamp']
    repair={'repair_id':rid,'sub_prompt_path':str(s['I']/'sub-prompts'/(rid+'.md')),'category':before['category'],'trigger':before['trigger'],'error_fingerprint':before['fingerprint'],'requirement_ids':before['sr_ids'],'source_revision_before':start['source_revision'],'source_revision_after':source['source_revision'],'timing_method':'system_timestamp_delta','timing_wall_clock':{'started_at':start['at'],'started_epoch_ms':start['epoch_ms'],'ended_at':end['at'],'ended_epoch_ms':end['epoch_ms']},'timing_provenance':{'start':start,'end':end},'duration_seconds':(end['epoch_ms']-start['epoch_ms'])/1000,'total_tokens':None,'token_unavailable_reason':'Verified per-repair telemetry not exposed by runner.','model':audit['generation_model'],'files_changed':[p for p,v in source['files'].items() if before['source']['files'].get(p)!=v],'evidence_before':before['evidence'],'evidence_after':evidence,'status':status}
    audit['repairs'].append(repair);audit['security']['source_revision']=source['source_revision']
    for row in audit['security']['requirements']:
        for item in row['evidence']:item['source_revision']=source['source_revision']
    audit['assessment_boundary']['source_revision']=source['source_revision']
    s['write'](OUT,audit);s['write'](s['D']/(rid+'-end.json'),end)
    for flag in ['--write','--check']:
        r=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',flag,str(OUT)],capture_output=True,text=True)
        assert r.returncode==0,r.stderr
    print(json.dumps({'repair':rid,'status':status,'duration':repair['duration_seconds'],'files':repair['files_changed']}))
