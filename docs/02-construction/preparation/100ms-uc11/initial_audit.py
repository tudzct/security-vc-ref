"""Current-run source assessment only; freeze before any source repair."""
import copy
import json
import re
import runpy
from pathlib import Path
s = runpy.run_path('docs/02-construction/preparation/100ms-uc11/run_support.py')
I, D, RUN = s['I'], s['D'], s['RUN']
A = Path('docs/03-audit/UC-11'); A.mkdir(parents=True, exist_ok=True)
OUT = Path('docs/05-experiments/UC-11') / (RUN + '.json')
assert not OUT.exists(), 'First-pass snapshot is immutable once persisted'
revision = json.loads((D / 'first-pass-source.json').read_text())['source_revision']
be = Path('docs/03-audit/UC-11-build-backend.log').read_text()
fe = Path('docs/03-audit/UC-11-build-frontend.log').read_text()
assert 'naming to docker.io/library/uc11-backend-check' in be and 'TS2339' in fe and 'TS6133' in fe
build = {'artifact_type': 'non-test-build-evidence', 'source_revision': revision, 'backend': {'command': 'docker build --target build -t uc11-backend-check finalsource/be', 'status': 'pass'}, 'frontend': {'command': 'docker build --target build -t uc11-frontend-check finalsource/fe', 'status': 'failed', 'compiler_exit_code': 2, 'errors': sorted(set(re.findall(r'src/[^\n]+error TS[^\n]+', fe)))}}
s['write'](A / 'first-pass-build.json', build)
for log in ['backend', 'frontend']: Path('docs/03-audit/UC-11-build-' + log + '.log').unlink()
base = 'finalsource/be/src/modules/content/'
notes = {
 'A01-01': ('met', base+'content.service.ts', 'START checks LIVE, joined membership and non-viewer live-stream role; STOP requires owner or joined HOST; media publisher is owner only.'),
 'A01-02': ('met', base+'content-source.service.ts', 'Sources bind session/principal; PDF read requires joined membership and the exact same-session ACTIVE PDF share. Media path binds session/share/source.'),
 'A01-03': ('met', base+'content.service.ts', 'Explicit public Share allowlist excludes journal hashes, principals, stored metadata and PDF bytes; request actor IDs cannot be assigned.'),
 'A01-04': ('met', base+'content.service.ts', 'Trusted Nest service performs authorization under session lock; frontend disabled controls confer no authority.'),
 'A02-01': ('met', 'finalsource/deployment/init-material.mjs', 'Existing generated service credentials/private signing keys are read from restricted material volumes; no default credential introduced.'),
 'A02-03': ('met', 'finalsource/fe/nginx.conf', 'autoindex off and exact authenticated byte route; private content volume is absent from Nginx static mounts.'),
 'A02-04': ('met', 'finalsource/BASELINE.md', 'Loopback research Swagger exposure is explicitly intended by baseline; Nginx blocks internal APIs and provider management remains private.'),
 'A03-01': ('met', 'finalsource/fe/security/preview-security.md', 'Existing dependency policy defines critical 24h/high 7d/medium 30d/low 90d deadlines and general update cadence; content policy keeps them applicable.'),
 'A03-02': ('not_evaluable', 'finalsource/be/security/resolved-components.json', 'Inventory and expected repositories are retained, but continuous upstream repository maintenance is outside retained current-run evidence; no external maintenance attestation is inferred.'),
 'A03-04': ('not_evaluable', 'finalsource/fe/package-lock.json', 'Lockfile integrity and expected npm registry are inspectable; external namespace ownership and the catalog condition of absence of dependency-confusion risk cannot be established from this source-only retained boundary.'),
 'A03-05': ('not_evaluable', 'finalsource/fe/src/components/content/ContentSharing.tsx', 'PDF bytes are processed by the native browser viewer; its parser/process isolation is an external browser boundary not attested by application source. Private adapter storage/network controls alone do not certify that platform isolation.'),
 'A04-01': ('met', 'finalsource/be/security/key-management-policy.json', 'Shared documented NIST SP800-57 key lifecycle policy applies to unchanged local CA/service/signing keys; feature creates no new key or overshared private key.'),
 'A04-02': ('met', 'finalsource/be/src/config/tls-policy.ts', 'Existing explicit approved TLS1.2/1.3 cipher allowlist is reused by content provider control; no custom cipher or mode added.'),
 'A04-03': ('met', base+'content.service.ts', 'Canonical command/key and PDF integrity use SHA-256; bearer MAC and provider Ed25519 use established native crypto; no MD5 cryptographic path added.'),
 'A04-04': ('met', base+'content-source.service.ts', 'Opaque source references use randomBytes(32) and browser command keys use 32 CSPRNG bytes. UUID domain IDs are not bearer secrets and grant no access.'),
 'A04-05': ('met', 'finalsource/compose.yaml', 'Browser/API, MySQL, media/control connections use verified TLS or encrypted WebRTC; existing trusted CA and secure transport are retained without plaintext fallback.'),
 'A05-01': ('met', 'finalsource/fe/src/components/content/ContentSharing.tsx', 'React text interpolation renders names/notices; only verified PDF blob and media streams reach typed DOM sinks. No HTML injection or arbitrary URL download sink exists.'),
 'A05-02': ('met', base+'content.service.ts', 'All session/member/share/journal lookups use parameterized QueryBuilder or TypeORM predicates; browser values never construct SQL fragments.'),
 'A06-01': ('met', 'finalsource/be/security/content-controls.md', 'Documents per-principal/global requests, registration counts, body/concurrency/storage, orphan/stopped retention and immutable one-active-share domain limit.'),
 'A06-02': ('met', base+'content.service.ts', 'Registered source selection precedes START, LIVE/membership/role and one-active-share checks precede insert; STOP checks owner/host and observed version before transition.'),
 'A06-03': ('met', base+'content-source.service.ts', 'Code enforces documented 60/600 per-minute operations, 5 recent registrations, 2048 entries, 256MiB storage, PDF format/10MiB and retention; global parser caps four receives.'),
 'A06-04': ('met', base+'content.service.ts', 'SERIALIZABLE transaction includes share, session version, immutable response and receipt; failed provider termination rejects before domain commit. Irreversible media closure on later DB failure is explicitly documented, without false successful domain response.'),
 'A06-05': ('met', base+'content-source.service.ts', 'Bounded expiring request map, global/principal windows, serialized registration, storage/source quotas and bounded PDF receive prevent unbounded feature allocations.'),
 'A08-01': ('met', base+'content.dto.ts', 'Allowlisted DTO fields and finite enums; adapter JSON/PDF routes narrow unknown input and private metadata is parsed into explicit primitive fields, without polymorphic constructors.'),
 'A08-03': ('met', 'finalsource/be/src/modules/sessions/session-auth.guard.ts', 'HS256 signature, sub/session/expiry are verified before trusted identity; existing provider signatures/nonces are verified before control messages are accepted.'),
 'A08-04': ('met', base+'content-source.service.ts', 'Source byte integrity and canonical payload/key hashes use 256-bit SHA-256; provider message integrity uses verified signatures with exact binding.'),
 'A08-05': ('met', base+'content.service.ts', 'Only action/kind/sourceReference/expectedVersion are inbound; service builds fresh rows and targeted STOP updates from trusted membership and stored share.'),
 'A09-01': ('met', 'finalsource/be/security/content-controls.md', 'Logging calls contain category/action/outcome only. Token, filename, source body, signing bytes, private metadata and PDF bytes are excluded.'),
 'A09-02': ('met', 'finalsource/be/src/modules/sessions/session-auth.guard.ts', 'Bearer success/failure and separate provider authentication success/failure emit categorical scheme/outcome events; no token is logged.'),
 'A09-03': ('met', 'finalsource/be/src/filters/http-exception.filter.ts', 'Safe filter and feature services log validation, scope/business, budget, replay and infrastructure rejections; content operation names are separated from join.'),
 'A10-01': ('met', 'finalsource/be/src/filters/http-exception.filter.ts', 'Domain/adapter routes return safe centralized messages and status envelope; unexpected exceptions cannot expose SQL, stack, key or byte content.'),
 'A10-02': ('met', 'finalsource/be/src/modules/streams/provider-observer.ts', 'Verified provider requests are bounded to 3s and 8192 bytes; failed control rolls back STOP while existing session remains available. Client catches source/media errors and retains session surfaces.'),
 'A10-03': ('met', base+'content.service.ts', 'Authentication/selection/provider/transaction exceptions reject with no successful receipt or domain write; native infrastructure errors become generic safe 503.'),
 'A10-04': ('met', base+'content.service.ts', 'Share transition, session revision, serialized result and replay receipt commit together and roll back on error; replays never dispatch another mutation.'),
 'A10-05': ('met', 'finalsource/be/src/main.ts', 'Route-scoped 10MiB PDF parser, four active receivers, receive timeout, finite per-user/global budgets and adapter storage quotas bound expensive operations.'),
}
resource = json.loads(Path('docs/02-construction/security-resources/UC-11-security.json').read_text())
rows = []
for item in resource['requirements']:
    sec = item['catalog_entry']['sec_id']; key = sec[4:]; status, path, rationale = notes[key]
    assert Path(path).is_file()
    rows.append({'sr_id': item['sr_id'], 'sec_id': sec, 'category': key[:3], 'applicability': 'indeterminate' if status == 'not_evaluable' else 'applicable', 'applicability_basis': item['catalog_entry']['applicability'] + ' Current UC-11 exchanges protected content through application and native provider/browser boundaries.', 'status': status, 'evidence': [{'type': 'source' if '/src/' in path else 'configuration', 'locator': path, 'observation': rationale, 'source_revision': revision}], 'counter_evidence_check': {'locations_checked': [path, 'finalsource/be/security/content-controls.md', str(A/'first-pass-build.json')], 'result': 'none_found', 'observation': 'Checked the current UC-specific implementation against the catalog condition; frontend compile errors are tracked separately and no runtime success is assumed. ' + ('The stated external boundary remains unverified.' if status == 'not_evaluable' else 'No contradictory source condition found for this specific control.')}, 'rationale': rationale})
def totals(items): return {'total': len(items), **{k: sum(r['status'] == k for r in items) for k in ['met', 'unmet', 'not_evaluable']}}
run = json.loads(Path('templates/research/audit-run.input.json').read_text()); config = json.loads(Path('docs/05-experiments/configurations/100ms-uc11-20261029-01.json').read_text()); assignment = config['runs'][0]
run.update(run_id=RUN, uc_id='UC-11', uc_name='Share Presentation Content', run_status='repair_required', replicate_index=assignment['replicate_index'], run_order=assignment['run_order'], audit_protocol='matched')
run['experiment_configuration'] = {k: config[k] for k in ['configuration_id', 'comparison_group_id', 'researcher_id']};run['experiment_configuration'].update(artifact='docs/05-experiments/configurations/100ms-uc11-20261029-01.json', checksum=json.loads((D/'run-activation.json').read_text())['configuration_checksum'],run_projection=str(D/'run-activation.json'),run_activation=str(D/'run-activation.json'))
client = json.loads((D/'client.json').read_text())
for field in ['generation_model', 'audit_model']:
    run[field] = {k: assignment[k] for k in ['requested_label', 'requested_model_id', 'requested_reasoning_effort', 'requested_reasoning_mode']};run[field].update(effective_model_id=None,effective_snapshot=None,effective_reasoning_effort=None,codex_client_version=client['pre_generation_version'],unavailable_reason='Current runner does not expose verified effective model/snapshot/effort telemetry; requested tuple is retained separately.')
run['codex_client']={'pre_generation_version':client['pre_generation_version']}
start = json.loads((D/'initial-start.json').read_text()); end=json.loads((D/'initial-end.json').read_text()); pt=json.loads((I/'prompt-generation-timing.json').read_text())
run['timing_provenance']={'initial_start':start,'initial_end':end}
run['timing_wall_clock']={**{'prompt_generation_'+key+'_'+suffix:pt[event][source] for key,event in [('started','start'),('ended','end')] for suffix,source in [('at','at'),('epoch_ms','epoch_ms')]},**{'initial_'+key+'_'+suffix:value[source] for key,value in [('started',start),('ended',end)] for suffix,source in [('at','at'),('epoch_ms','epoch_ms')]}}
run['first_pass_security']={'source_revision':revision,**totals(rows),'requirements':copy.deepcopy(rows)}
run['security']={'source_revision':revision,'frozen_sec_ids':[r['sec_id'] for r in rows],**totals(rows),'categories':{'A'+str(i).zfill(2):totals([r for r in rows if r['category']=='A'+str(i).zfill(2)]) for i in range(1,11)},'requirements':copy.deepcopy(rows)}
run.update(repairs=[],ui_accuracy_percent=None,flow_accuracy_percent=None,complexity={'components':{'actors':1,'main_flow_steps':1,'alternate_exception_flows':2,'data_entities':2,'integrations':2,'security_sensitivity':2,'ui_states':2},'rationale':'Two actor boundaries, six main steps, PDF/STOP alternatives and failure, transactional aggregate, media/content adapters, membership/ownership and responsive presenter states.'},tokens={'initial_total':None,'input':None,'output':None,'unavailable_reason':'Verified current-turn model token telemetry is not exposed; never estimated from file sizes.'},assessment_boundary={'uc_id':'UC-11','run_id':RUN,'source_revision':revision,'allowed_evidence':['current generated source/configuration',str(A/'first-pass-build.json')],'historical_metric_vectors_used':False},runtime_verification={'status':'pending','reason':'Current-source Docker start/smoke follows persisted first-pass audit.'},blockers=['Frontend TS2339 Content-Type union narrowing','Frontend TS6133 unused Figma helper destructuring','Post-generation Docker/runtime/UI evidence pending'])
s['write'](OUT,run)
print(json.dumps({'audit':str(OUT),'first_pass_security':totals(rows),'source_revision':revision}))
