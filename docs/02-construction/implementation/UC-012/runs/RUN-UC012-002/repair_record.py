"""Capture repair boundaries and append canonical telemetry without rescoring history."""
from pathlib import Path
import copy
import hashlib
import json
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[5]
AUDIT = ROOT / 'docs/05-experiments/UC-012/RUN-UC012-002.json'

def capture(repair_id, event):
    label = f'{repair_id}-{event}'
    snapshot = json.loads(subprocess.check_output([sys.executable, str(HERE / 'source_snapshot.py'), label], text=True))
    result = json.loads(subprocess.check_output([sys.executable,
        str(ROOT / '.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py'),
        '--uc-id', 'UC-012', '--run-id', 'RUN-UC012-002', '--phase', repair_id,
        '--event', event, '--source-revision', snapshot['source_revision']], text=True))
    (HERE / (label + '.json')).write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    return result

mode, repair_id = sys.argv[1:3]
data = json.loads(AUDIT.read_text(encoding='utf-8'))
pending_path = HERE / (repair_id + '-record.json')
if mode == 'start':
    assert len(data['repairs']) < 10
    assert repair_id not in [item['repair_id'] for item in data['repairs']]
    spec = json.loads(sys.stdin.read())
    stamp = capture(repair_id, 'start')
    spec.update(repair_id=repair_id, model=copy.deepcopy(data['generation_model']),
        source_revision_before=stamp['source_revision'], timing_method='system_timestamp_delta',
        timing_provenance={'start': stamp}, total_tokens=None, input_tokens=None, output_tokens=None,
        token_unavailable_reason='Per-repair runner telemetry unavailable; workflow measurement deferred to later turn.')
    prompt = ROOT / f'docs/02-construction/implementation/UC-012/sub-prompts/{repair_id}.md'
    prompt.parent.mkdir(parents=True, exist_ok=True)
    prompt.write_text(f'''# Bug-fixing sub-prompt: {repair_id}

## Run context

- UC: UC-012 — View Upcoming Invoices List; run: RUN-UC012-002.
- Parent: docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md (Approved).
- Model: Sol Light / gpt-5.6-sol / low / standard. Effective runner tuple unavailable.
- Category / trigger: {spec['category']} / {spec['trigger']}.
- Fingerprint: {spec['error_fingerprint']}.
- Evidence: {spec['evidence_before']}.
- Affected requirements: {', '.join(spec.get('requirement_ids', [])) or 'Permitted build/runtime/UI completion gate'}.
- Before revision: {stamp['source_revision']}.
- Timing: system_timestamp_delta; start {stamp['at']} / {stamp['epoch_ms']}.

## Objective

{spec['objective']}

## Mandatory boundaries

Inspect the root cause and make only the coherent correction for this fingerprint.
Preserve approved UC behavior, schema, authorization, ownership, response envelope,
frozen Prompt E, immutable UC and first-pass audit. Do not introduce features,
dependencies, tests or test cases. Do not weaken security controls. Unrelated
errors require another repair ID. Stop for any material unapproved decision.

## Required completion

Rerun the exposing non-test check and minimal downstream evidence, capture the
dedicated end timestamp, and append model, revisions, changed files, duration,
evidence and resolved/unresolved status to the canonical run JSON. Preserve every
first-pass row unchanged. Count this invocation toward the upper bound of ten.
''', encoding='utf-8')
    spec['sub_prompt_path'] = prompt.relative_to(ROOT).as_posix()
    pending_path.write_text(json.dumps(spec, indent=2) + '\n', encoding='utf-8')
    data['run_status'] = 'repair_required'
    AUDIT.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(stamp))
else:
    spec = json.loads(pending_path.read_text(encoding='utf-8'))
    spec.update(json.loads(sys.stdin.read()))
    stamp = capture(repair_id, 'end')
    spec['source_revision_after'] = stamp['source_revision']
    spec['timing_provenance']['end'] = stamp
    start = spec['timing_provenance']['start']
    spec['timing_wall_clock'] = {'started_at': start['at'], 'started_epoch_ms': start['epoch_ms'],
        'ended_at': stamp['at'], 'ended_epoch_ms': stamp['epoch_ms']}
    spec['duration_seconds'] = (stamp['epoch_ms'] - start['epoch_ms']) / 1000
    before = json.loads((HERE / f'{repair_id}-start-source.json').read_text(encoding='utf-8'))
    after = json.loads((HERE / f'{repair_id}-end-source.json').read_text(encoding='utf-8'))
    old = {x['path']: x['sha256'] for x in before['files']}
    spec['files_changed'] = [x['path'] for x in after['files'] if old.get(x['path']) != x['sha256']]
    frozen = hashlib.sha256(json.dumps(data['first_pass_security'], sort_keys=True).encode()).hexdigest()
    data['repairs'].append(spec)
    data['security']['source_revision'] = stamp['source_revision']
    for row in data['security']['requirements']:
        for evidence in row['evidence']:
            evidence['source_revision'] = stamp['source_revision']
    data['run_status'] = 'runtime_pending' if spec['status'] == 'resolved' else 'repair_required'
    assert hashlib.sha256(json.dumps(data['first_pass_security'], sort_keys=True).encode()).hexdigest() == frozen
    AUDIT.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
    pending_path.write_text(json.dumps(spec, indent=2) + '\n', encoding='utf-8')
    for flag in ('--write', '--check'):
        checked = subprocess.run([sys.executable, str(ROOT / '.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py'), flag, str(AUDIT)], capture_output=True, text=True)
        if checked.returncode: raise RuntimeError(checked.stderr)
    print(json.dumps({'repair': repair_id, 'status': spec['status'], 'duration_seconds': spec['duration_seconds'], 'source_revision': stamp['source_revision'], 'metrics_write_check': 'passed'}))
