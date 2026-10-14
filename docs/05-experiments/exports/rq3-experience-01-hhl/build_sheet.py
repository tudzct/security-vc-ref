"""Export canonical run fields; does not mutate experiment evidence."""
import hashlib
import json
from collections import Counter
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).parent
rows = []
sources = []
for i in range(1, 15):
    uc = f'UC-{i:03d}'
    path = ROOT / f'docs/05-experiments/{uc}/{uc}-SOL61-MEDIUM-R03.json'
    raw = path.read_bytes()
    d = json.loads(raw)
    assert d['uc_id'] == uc
    s = d['security']
    t = d['timing_seconds']
    digest = hashlib.sha256(raw).hexdigest()
    prefix = f"Evidence: {path.relative_to(ROOT)}\nSHA-256: {digest}\n"
    cells = [{} for _ in range(39)]
    def setcell(col, value, field, explanation=''):
        v = {'numberValue': value} if isinstance(value, (int, float)) else {'stringValue': str(value) if value is not None else 'N/A'}
        cells[col-1] = {'userEnteredValue': v, 'note': f'Field: {field}\n' + explanation}
    for col, field in [(1,'uc_id'), (2,'uc_name'), (3,'run_id'), (4,'run_order'), (7,'audit_protocol'), (8,'run_status'), (18,'all_sub_prompt_count'), (23,'ui_accuracy_percent'), (24,'flow_accuracy_percent'), (32,'final_source_hash')]:
        setcell(col, d.get(field), field)
    setcell(5, d['generation_model']['requested_model_id'], 'generation_model.requested_model_id', 'Requested model; effective execution metadata unavailable, not asserted.')
    setcell(6, d['generation_model']['requested_reasoning_effort'], 'generation_model.requested_reasoning_effort', 'Requested reasoning; not asserted as effective.')
    for col in range(9,13):
        setcell(col, None, 'first_pass security assessment', 'RQ3 assesses security only after repair closure. No first-pass security measurement; N/A is not zero or not_evaluable.')
    if s.get('requirements'):
        counts = Counter(x['status'] for x in s['requirements'])
        assert len(s['requirements']) == s['total']
        assert len({x['sr_id'] for x in s['requirements']}) == s['total']
        for field in ['met','unmet','not_evaluable']:
            assert counts[field] == s[field]
        assert round(s['met']/s['total']*100,2) == s['acceptance_percent']
    for col, field in [(13,'met'),(14,'unmet'),(15,'not_evaluable'),(16,'total'),(17,'acceptance_percent')]:
        setcell(col, s.get(field), 'security.'+field, s.get('reason','Final assessment; denominator includes every frozen SR.'))
    assert len(d['repairs']) == d['all_sub_prompt_count']
    for col, field in [(19,'prompt_generation'),(20,'initial'),(21,'all_repairs'),(22,'whole_uc')]:
        seconds = t.get(field)
        quality = d.get('timing_quality',{})
        unavailable = quality and field in ['all_repairs','whole_uc'] and quality.get('active_only_'+('repair' if field == 'all_repairs' else 'whole_uc')+'_seconds') is None
        explanation = 'Converted from seconds to milliseconds (×1000).'
        value = float(Decimal(str(seconds))*1000) if seconds is not None else None
        if unavailable:
            value = None
            explanation = f"Active-only timing unavailable; raw interval = {seconds} seconds ({float(Decimal(str(seconds))*1000)} ms). " + quality['unavailable_reason']
        setcell(col,value,'timing_seconds.'+field,explanation)
    for col, field in [(25,'workflow_total'),(26,'workflow_input'),(27,'workflow_output'),(28,'workflow_fresh_input'),(29,'workflow_cached_input'),(30,'workflow_turns'),(31,'workflow_tool_calls'),(38,'whole_uc_total')]:
        setcell(col,d['tokens'].get(field),'tokens.'+field,d['tokens'].get('unavailable_reason','No observed telemetry in canonical evidence.'))
    setcell(33,None,'tokens.workflow_observation',json.dumps(d['tokens'].get('workflow_observation',{}),ensure_ascii=False)+'; No observed post-run token evidence retained in repository. No estimates.')
    setcell(39,None,'observed_to_repair_stop_tokens','No observed repair-stop token evidence retained in canonical run.')
    if d.get('blockers'):
        cells[7]['note'] += '\nBlockers: '+json.dumps(d['blockers'],ensure_ascii=False)
    if d.get('ui_accuracy_percent') is None:
        cells[22]['note'] += '\nNo numeric UI accuracy available. N/A is not a failed score.'
    if d.get('final_source_hash') is None:
        cells[31]['note'] += '\nFinal hash not frozen. Candidate hash is not substituted.'
    cells[0]['note'] = prefix + cells[0]['note']
    rows.append({'values':cells})
    sources.append({'uc_id':uc,'path':str(path.relative_to(ROOT)),'sha256':digest,'run_status':d['run_status']})
payload = {'spreadsheet_id':'1pAr2lKjokBenjJ1JTerlRwp5_RLG68mzpNHEZBK5ijQ','template_sheet_id':1869088110,'sheet_title':'rq3-experience-01-hhl','rows':rows,'sources':sources}
(OUT/'sheet-export.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'rows':len(rows),'columns':39,'statuses':dict(Counter(x['run_status'] for x in sources))}))
