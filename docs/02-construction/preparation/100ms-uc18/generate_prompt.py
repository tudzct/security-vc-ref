"""Persist UC-18 Draft from its approved inputs; no application mutation."""
import hashlib
import json
import pathlib
import subprocess

P = pathlib.Path
I = P('docs/02-construction/implementation/UC-18')
C = P('docs/05-experiments/configurations/100ms-uc18-20261031-01.json')
R = P('docs/02-construction/security-resources/UC-18-security.json')
O = P('docs/02-construction/coding-prompts/UC-18-security-coding-prompt.md')


def sha(path):
    return 'sha256:' + hashlib.sha256(P(path).read_bytes()).hexdigest()


def write(path, value):
    P(path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


assert not O.exists() and not R.exists()
c = json.loads(C.read_text())
assert c['status'] == 'Confirmed'
scope = c['use_cases'][0]['security_scope']
selected = scope['selected_sec_ids']
catalog_path = P('docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json')
catalog = json.loads(catalog_path.read_text())
assert c['catalog_revision'].endswith(sha(catalog_path))
by_id = {r['sec_id']: r for r in catalog['requirements']}
assert len(by_id) == 50 and len(selected) == len(set(selected)) == 35
receipt = json.loads((I / 'security-scope-activation.json').read_text())
assert receipt['configuration_checksum'] == sha(C)
timing = json.loads((I / 'prompt-generation-timing.json').read_text())
start = timing['start']
assert start['configuration_checksum'] == sha(C) and start['uc_id'] == 'UC-18'
requirements = [
    {
        'sr_id': 'SR-UC-18-' + sec[4:],
        'catalog_entry': by_id[sec],
        'source_supplements': [],
        'traceability': {
            'ac_br_ids': ['BR-END-SESSION-' + str(n).zfill(2) for n in range(1, 12)],
            'layers': ['frontend', 'backend', 'configuration', 'provider-adapter'],
            'evidence_types': ['source', 'configuration', 'build', 'Docker runtime'],
        },
    }
    for sec in selected
]
resource = {
    'artifact_type': 'security-coding-resource',
    'uc_id': 'UC-18',
    'security_scope_activation': str(I / 'security-scope-activation.json'),
    'configuration_artifact': str(C),
    'configuration_checksum': sha(C),
    'catalog_revision': c['catalog_revision'],
    'selection_mode': scope['selection_mode'],
    'category_totals': scope['category_totals'],
    'requirements': requirements,
    'assets_and_boundaries': [
        {'asset': 'Session termination', 'boundary': 'Authenticated same-session JOINED HOST; server-resolved ownership and serialized revision.'},
        {'asset': 'Participants and related resources', 'boundary': 'Atomic exact-session terminal transitions with no cross-session effect.'},
        {'asset': 'Mutation receipt', 'boundary': 'Immutable exact-intent 24-hour replay before fresh terminal-state checks.'},
        {'asset': 'Physical media', 'boundary': 'Private signed provider adapter and real media termination; persisted restart reconciliation.'},
        {'asset': 'Ended state read', 'boundary': 'Own former-member state only; no access granted to nonmembers or unrelated sessions.'},
    ],
    'assumptions': ['Use source A-18/A-19/A-20/A-21 and shared MutationGateway; feasibility review is not compliance or runtime completion evidence.'],
    'exclusions': ['Historical financial inputs', 'Functional tests/test cases', 'Independent scanners during generation'],
    'residual_risk': [],
}
write(R, resource)
projection = subprocess.check_output([
    'python3', '.codex/skills/gen-security-coding-resource/scripts/render_prompt_e.py',
    '--uc-id', 'UC-18', '--selected', *selected,
], text=True)
u = c['use_cases'][0]
front = {
    'artifact_type': 'security-coding-prompt', 'status': 'Draft',
    'uc_id': 'UC-18', 'uc_name': 'End a Session for Everyone',
    'source_use_case': u['source_use_case'], 'source_use_case_checksum': u['source_checksum'],
    'functional_baseline': '100ms-video-conferencing-and-live-streaming',
    'prompt_input_adaptation': str(I / 'prompt-input-adaptation.json'),
    'security_resource': str(R), 'security_point_selection_mode': scope['selection_mode'],
    'security_scope_activation': str(I / 'security-scope-activation.json'),
    'experiment_configuration_artifact': str(C), 'experiment_configuration_checksum': sha(C),
    'security_requirements_total': len(selected),
    'schema_artifact': str(I / 'schema.json'), 'schema_status': 'NoChangeRequired',
    'runtime_integration': str(I / 'runtime-integration.json'),
    'figma_dataset_version': u['figma_dataset_version'], 'figma_manifest': u['figma_manifest'],
    'figma_manifest_checksum': u['figma_manifest_checksum'],
    'figma_inventory': str(I / 'design-inventory.json'),
    'google_sheets_source': 'not-applicable', 'unresolved_decisions': [],
    'prompt_generation_timing_method': 'system_timestamp_delta',
    'prompt_generation_started_at': start['at'], 'prompt_generation_started_epoch_ms': start['epoch_ms'],
}
body = P('docs/02-construction/preparation/100ms-uc18/prompt-body.md').read_text()
tail = '''

## Prompt F: Implementation Context

Follow AGENTS.md, PROJECT_CONTEXT.md, the file-driven workflow, experiment gates and artifact retention policy. Read all checksum-bound inputs in UC-18 prompt-input-adaptation.json, runtime-integration.json, schema.json, design-inventory.json and frozen manifest. Active immutable 100ms UC/API/shared model controls behavior, Prompt E controls the frozen security intervention, approved schema controls persistence and frozen dataset controls visuals. Historical financial inputs are unrelated. No Google Sheets source applies. BR IDs remain traceability anchors, never business-correctness metrics.

This prompt is Draft awaiting explicit researcher approval. Do not mutate finalsource before approval. No new schema approval is needed for the evidenced existing mappings; stop for a concrete Draft if a new physical change proves necessary. After prompt approval, read MODEL-SELECTION-GATE.md, activate exactly one configured run and validate its compact run-activation.json against the Confirmed configuration before codex --version, source-generation timing or source mutation. Record the real source baseline and preserve unrelated work; never infer prompt or source activation from dataset approval.

Invoke gen-source-code with affected React/Nest skills and automatic audit-generation-metrics. Generate application source only under finalsource. Do not create or run functional tests/test cases or independent ZAP/Semgrep scans. Reuse compatible pinned dependencies and approved schema; do not add unrelated features, unapproved migrations, paid accounts or hosted providers. Mandatory runtime is Docker Compose; no native host Node/MySQL fallback. Use existing research-local TLS/identity material without exposing secrets, altering OS trust or bypassing certificate verification.

Capture automatic prompt/generation/repair timing and observed model/token telemetry; do not estimate missing values or derive tokens from tool duration. Freeze first_pass_security with evidence for all 35 SRs before any repair. Perform one bounded evidenced bug-fixing sub-prompt per defect, maximum 10 total repairs, preserving first-pass metrics. Final security has exactly one met/unmet/not_evaluable result per frozen SR and matching category/overall totals. Missing assessments or runtime prerequisites leave the run non-terminal.

Standing researcher authorization covers Docker audit. Recheck daemon, Compose and capacity at activation, rebuild affected images from current source and verify running containers, healthchecks and UI/API reachability separately. Exercise approved trigger, confirm, cancel, success and failure as bounded runtime smoke evidence without test cases. Include multi-client terminal-state delivery, exact replay, host authorization and actual termination of active broadcast/share/recording media, with unaffected other-session control. Do not invent successful runtime results or treat stale images, DB terminal rows, prompts or adapter acknowledgments as proof of real media delivery/termination. Runtime failures re-enter the evidenced repair workflow. Freeze the final source hash and finalize canonical JSON only after all required gates pass; render Markdown reports only on explicit request.
'''


def persist():
    O.write_text('---\n' + ''.join(k + ': ' + json.dumps(v, ensure_ascii=False) + '\n' for k, v in front.items()) + '---\n\n' + body + '\n\n' + projection + tail)


persist()
end = json.loads(subprocess.check_output([
    'python3', '.codex/skills/gen-coding-prompt/scripts/capture_prompt_timestamp.py',
    '--uc-id', 'UC-18', '--configuration-checksum', sha(C), '--event', 'end',
], text=True))
assert end['epoch_ms'] >= start['epoch_ms']
duration = (end['epoch_ms'] - start['epoch_ms']) / 1000
front.update(generated_at=end['at'], prompt_generation_ended_at=end['at'], prompt_generation_ended_epoch_ms=end['epoch_ms'], prompt_generation_duration_seconds=duration)
persist()
write(I / 'prompt-generation-timing.json', {'start': start, 'end': end, 'duration_seconds': duration, 'method': 'system_timestamp_delta'})
assert O.read_text().split('## Prompt E: Security Requirements', 1)[1].split('## Prompt F: Implementation Context', 1)[0].rstrip() == projection.split('## Prompt E: Security Requirements', 1)[1].rstrip()
assert [r['catalog_entry']['sec_id'] for r in resource['requirements']] == selected
assert all(r['catalog_entry'] == by_id[r['catalog_entry']['sec_id']] for r in resource['requirements'])
print(json.dumps({'prompt': str(O), 'status': 'Draft', 'security_resource': str(R), 'requirements': len(requirements), 'duration_seconds': duration}, ensure_ascii=False))
