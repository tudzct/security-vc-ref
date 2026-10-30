"""Persist the UC-11 Draft with an exact frozen catalog projection."""
import hashlib
import json
import subprocess
from pathlib import Path

I = Path('docs/02-construction/implementation/UC-11')
C = Path('docs/05-experiments/configurations/100ms-uc11-20261029-01.json')
P = Path('docs/02-construction/coding-prompts/UC-11-security-coding-prompt.md')
S = Path('docs/02-construction/security-resources/UC-11-security.json')
D = Path('resource/figma-design-dataset/2026-10-29-100ms-uc11-001')
sha = lambda p: 'sha256:' + hashlib.sha256(Path(p).read_bytes()).hexdigest()
write = lambda p, v: Path(p).write_text(json.dumps(v, ensure_ascii=False, indent=2) + '\n')
c = json.loads(C.read_text())
uc = c['use_cases'][0]
selected = uc['security_scope']['selected_sec_ids']
catalog_path = Path('docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json')
catalog = json.loads(catalog_path.read_text())
assert len(catalog['requirements']) == 50
by_id = {r['sec_id']: r for r in catalog['requirements']}
required = catalog['generation_contract']['source_fallback_policy']['required_prompt_e_fields']
for record in catalog['requirements']:
    assert record['security_point'] == 1
for sec_id in selected:
    for field in required:
        value = by_id[sec_id].get(field)
        assert value is not None and value != '', (sec_id, field)
        assert not (isinstance(value, str) and ('not specified' in value.lower() or 'not populated' in value.lower())), (sec_id, field)
receipt = json.loads((I / 'security-scope-activation.json').read_text())
assert c['status'] == 'Confirmed' and receipt['configuration_checksum'] == sha(C)
assert uc['figma_manifest_checksum'] == sha(D / 'manifest.json')
timing = json.loads((I / 'prompt-generation-timing.json').read_text())
start = timing['start']
assert start['configuration_checksum'] == sha(C)
resource = {
    'artifact_type': 'security-coding-resource', 'uc_id': 'UC-11',
    'security_scope_activation': str(I / 'security-scope-activation.json'),
    'configuration_artifact': str(C), 'configuration_checksum': sha(C),
    'catalog_revision': c['catalog_revision'], 'selection_mode': uc['security_scope']['selection_mode'],
    'category_totals': uc['security_scope']['category_totals'],
    'assets_and_boundaries': [
        {'asset': 'ContentShare and session revision', 'boundary': 'Untrusted browser command to trusted membership/transaction service and MySQL'},
        {'asset': 'Selected screen tracks and PDF bytes', 'boundary': 'Authenticated local content/media adapter; source references bound to principal/session; no arbitrary network or filesystem dereference'},
        {'asset': 'Session bearer identity and provider control material', 'boundary': 'Memory-only client access, verified backend identity, ignored restricted deployment storage and verified TLS'},
    ],
    'requirements': [{'sr_id': 'SR-UC-11-' + sec_id[4:], 'catalog_entry': by_id[sec_id], 'source_supplements': [], 'traceability': {'ac_br_ids': ['BR-SHARE-CONTENT-' + str(i).zfill(2) for i in range(1, 8)], 'layers': ['frontend', 'backend', 'content-media-adapter', 'configuration'], 'evidence_types': ['source', 'configuration', 'build', 'Docker runtime']}} for sec_id in selected],
    'assumptions': [], 'exclusions': [], 'residual_risk': [],
}
write(S, resource)
projection = subprocess.run(['python3', '.codex/skills/gen-security-coding-resource/scripts/render_prompt_e.py', '--uc-id', 'UC-11', '--selected', *selected], capture_output=True, text=True, check=True).stdout.rstrip()
metadata = {
    'artifact_type': 'security-coding-prompt', 'status': 'Draft', 'uc_id': 'UC-11', 'uc_name': 'Share Presentation Content',
    'source_use_case': uc['source_use_case'], 'source_use_case_checksum': uc['source_checksum'],
    'functional_baseline': '100ms-video-conferencing-and-live-streaming',
    'security_resource': str(S), 'security_point_selection_mode': uc['security_scope']['selection_mode'],
    'security_scope_activation': str(I / 'security-scope-activation.json'),
    'experiment_configuration_artifact': str(C), 'experiment_configuration_checksum': sha(C),
    'security_requirements_total': len(selected), 'schema_artifact': str(I / 'schema.json'), 'schema_status': 'NoChangeRequired',
    'runtime_integration': str(I / 'runtime-integration.json'),
    'figma_dataset_version': D.name, 'figma_manifest': str(D / 'manifest.json'), 'figma_manifest_checksum': sha(D / 'manifest.json'),
    'figma_inventory': str(I / 'design-inventory.json'), 'ui_reconstruction': str(I / 'ui-reconstruction.json'),
    'google_sheets_source': 'not-applicable', 'unresolved_decisions': [],
    'prompt_generation_timing_method': 'system_timestamp_delta', 'prompt_generation_started_at': start['at'],
    'prompt_generation_started_epoch_ms': start['epoch_ms'], 'prompt_generation_timing_artifact': str(I / 'prompt-generation-timing.json'),
}
body = r'''
# UC-11 Security Coding Prompt — Share Presentation Content

## Prompt A: Backend API

Extend the existing NestJS 11/strict TypeScript/TypeORM/MySQL application under finalsource/be for immutable 100ms UC-11. Read the checksum-bound inputs in docs/02-construction/implementation/UC-11/prompt-input-adaptation.json, including the complete UC and BR-SHARE-CONTENT-01 through BR-SHARE-CONTENT-07, API-CONTENT-SHARE-CONTROL, API-SESSION-STATE, common representations, shared model, UC-02 MutationGateway and assumptions A-11/A-19/A-20/A-22/A-23. The historical financial UC-011 is not this feature. Preserve unrelated source and previously working UC flows.

Implement protected POST /api/v1/sessions/{sessionId}/content-share/commands. Reuse SessionAuthGuard, trusted SessionIdentity, existing feature-module architecture, DatabaseModule, validation, global safe filter/interceptor and safe field converters. Keep controllers thin and authorization/transactions in the service. Explicitly reuse the compatible approved physical contract docs/02-construction/implementation/UC-02/schema.json as assessed by UC-11/schema.json: existing content_shares, sessions, idempotency_records and mutation_responses, with same-session owner FK and the unique active-share expression index. No schema change or migration is proposed; keep synchronize=false.

Wire contract: bearer session access, application/json, required opaque Idempotency-Key header, canonical UUID sessionId, no query parameters. Body is an object with action required and exactly START or STOP; kind optional/nullable and otherwise SCREEN or PDF; sourceReference optional/nullable and otherwise a string; expectedVersion optional/nullable and otherwise a JSON integer. Reject unknown properties, malformed types, non-finite/unsafe integers and invalid enum values without coercion. Preserve omission/null semantics and the distinction between wire-schema rejection and unmet command preconditions. Browser-supplied principal/owner/session fields cannot override trusted identity. Retain the existing request/header bounds and safe errors.

Fresh-command behavior:

1. BR-01: verify token principal and session, resolve that principal's same-session JOINED participant, and derive ownerParticipantId from this trusted membership. Registered and guest access follow the same policy.
2. BR-02: select the exact path session, require session not ENDED, and retain declared safe missing-resource/access outcomes.
3. BR-03: require a nonempty trimmed command key while retaining its exact opaque bytes for equality and hashing.
4. BR-04: START requires LIVE session, absent/null expectedVersion, selected non-null kind, and a nonempty sourceReference supplied by the authorized content adapter. Require no ACTIVE share. In LIVE_STREAM, reject a VIEWER; do not impose HOST-only or live-stream-only restrictions on eligible conference members. Resolve the adapter source in the trusted session/principal scope; never interpret this field as an arbitrary URL, filesystem path or credential.
5. BR-05: STOP selects the one ACTIVE same-session share matching expectedVersion. Its owner or a joined HOST may stop it; other participants may not. START/STOP dispatch must not combine their different preconditions.
6. BR-06: START creates a server-generated share UUID, trusted session/owner IDs, the exact selected kind/source reference, ACTIVE status, version=1, UTC startedAt and stoppedAt=null. STOP updates that existing share to STOPPED, version=expectedVersion+1 and UTC stoppedAt, preserving its identity/source/startedAt. Bound numeric overflow safely.
7. BR-07: retain and handle the database one-active-share constraint as well as service serialization. Concurrent starts cannot both succeed; concurrent/stale stops cannot mutate the wrong version. Never mutate participant roles, stage requests, recordings or unrelated stream state as a side effect of this UC.

Follow the shared MutationGateway: SERIALIZABLE transaction locks sessions.id before journal/resource/membership dispatch; use principal/session/operation/exact-key deduplication, canonical decoded method/path/body SHA-256 and the existing collision-safe key-hash lookup with exact key comparison. An unexpired same-key/same-payload receipt returns the immutable original HTTP 200 envelope before fresh domain preconditions, including after later stop/leave/end. Changed payload is HTTP 409 without domain writes. Atomically replace expired receipts; retain successful receipts for 24 hours. Fresh share effects, session.version increment exactly once, serialization and receipt commit together. Replays/rejections never advance versions. Infrastructure failure rolls back domain effects; bound transient transaction retries. Do not store bearer/provider tokens or raw sensitive source bytes in receipts/logs.

Return HTTP 200 { success: true, message: "Request completed.", data: { share, sessionVersion } }. Explicit Share allowlist is shareId, sessionId, ownerParticipantId, kind, status, sourceReference, version, startedAt, stoppedAt, using UTC wire timestamps and the actual committed revisions. Preserve declared HTTP 400/401/403/404/409/422/503 and safe message "The request could not be completed." through the existing { success:false,statusCode,message,timestamp,path } error filter. Reuse the approved global normalization; do not bypass it to imitate raw common error examples. Extend/reuse GET /api/v1/sessions/{sessionId}/state to return the actual ACTIVE share or null, without domain writes or changing existing membership, stage-request audience, polling cursors or other representations.

Implement the concrete local media/content integration in UC-11/runtime-integration.json; an empty interface or mocked provider result is insufficient. Existing MediaMTX, verified local TLS and restricted session provisioning are available. Keep the existing live-stream starts routes working. Use a separate same-session share/source media path and extend provider authorization to inspect the exact ACTIVE ContentShare: publisher must be its current JOINED owner; readers must be current JOINED session members; source/kind/session bindings and non-ended lifecycle must match. Reject client-selected foreign sources and path/query ambiguity. Content-media authorization must serialize with the session's mutation lock so a STOP cannot race a new authorized publisher.

Provide the local adapter transport under /api/adapters/content/sessions/{sessionId}/sources, distinct from the frozen domain command API. POST application/json {kind:"SCREEN"} registers a random opaque source reference bound to verified principal/session; POST application/pdf accepts a selected PDF of at most 10 MiB and registers its source. GET /api/adapters/content/sessions/{sessionId}/sources/{sourceReference} returns PDF bytes only after joined-membership and matching ACTIVE PDF-share checks; it never exposes an unbound/orphan/foreign/stopped source. Document adapter responses and safe errors. Scope any larger body parser/proxy limit to this adapter route, retaining other endpoint limits. Validate actual PDF signature/content type, bound requests/storage/concurrency, use generated storage names and atomic restricted filesystem writes in ignored deployment storage or a private Compose volume. No arbitrary remote fetching, public static directory, client filenames as paths, executable upload interpretation, or raw media/PDF bytes in MySQL. Unclaimed registrations expire after 15 minutes; do not expire a legitimately ACTIVE source. Deny stopped-source reads immediately and clean stopped bytes within 24 hours. Keep source metadata/private bytes separate from application source and sanitize logs.

Screen transport uses real getDisplayMedia tracks with WHIP publication/WHEP consumption. PDF transport delivers the exact selected bytes to other authorized clients through the local adapter. Use existing verified TLS/material and bounded control requests; do not modify trust stores, bypass certificate verification or create paid accounts. STOP must close local peers and terminate the exact corresponding provider sessions, not only remove a DOM tile. Sequence bounded provider termination with the locked STOP so an unverified termination never becomes a fabricated successful stop; reject/rollback domain mutation on a termination failure and permit an explicit same-command retry. Account for in-flight provider sessions, enforce stopped-source denial and preserve existing stream-stop cleanup. Keep provider/service authentication separate from application bearer credentials. Record concrete sequencing and bounds during initial generation rather than delegating adapter design to the researcher.

## Prompt B: Frontend UI

Extend the existing React 18/TypeScript/Vite/Tailwind application under finalsource/fe, including joined conference, broadcast and watch surfaces as allowed by actual role. Reuse memory-only session access, API client, session-state integration, components, media lifecycle and existing chat/roster/stage/reaction controls. A frontend visibility check is UX only; backend remains authoritative.

Use the exact frozen dataset resource/figma-design-dataset/2026-10-29-100ms-uc11-001/manifest.json and its frontmatter checksum. UC-11/design-inventory.json contains all 280 required snapshots from review-authorized collections 6007:86770, 6007:55138, 6007:77656 and 6012:52233. Reconstruct the complete visible component/group tree, geometry, typography, local static assets, hierarchy and states. Relevant examples include 6007:87336/87343, 6007:58057/58063/58070, mobile 6012:53894/53900 and the entire desktop layout frontier, including 6007:77993/78001/78008. Do not silently choose a representative frame or omit Figma-only components. Do not use a screenshot/export/whole-screen SVG as an implementation asset. Use high-fidelity context and exact local asset slots; keep participant media dynamic.

Implement the Start Sharing popover with Screen and PDF choices, source confirmation, presenter/content layout, active indication, authorized Stop Sharing and safe progress/error states. Follow UC-11/ui-reconstruction.json for the minimal PDF file-selection control within the captured PDF dialog and minimum missing stop/error controls using the same frame's tokens. Preserve the visible URL-field design, but only a registered local adapter source is actionable; do not infer arbitrary URL fetching or PDF annotation/editing business features from kit copy. Figma-only controls remain visual without invented navigation or domain APIs. The immutable UC determines behavior and the frozen dataset determines visuals; this inference is not a UI approval gate.

Support keyboard opening, focus movement, labels, visible focus, Escape/cancel, dismissal and focus restoration. Screen selection runs only from a user gesture and respects browser permission/cancellation. Choose and confirm a real PDF through the local adapter. Render untrusted names/notices as text. Own local preview and remote received content must be distinguishable in evidence. Preserve session video/chat/other controls when dismissing, cancelling or encountering a failure. FE verification must establish 100% visible-node coverage and deterministic natural-size screenshots with perceptual similarity >=0.90; retain referenced screenshot/coverage evidence only.

## Prompt C: API Integration and Flow

Add typed ShareKind, ShareAction, public Share and command/state envelopes. Use the exact protected domain route and adapter transport above, current memory-only session access and abortable bounded requests. Never put tokens in URLs, persistent browser storage, logs, screenshots or reports. Derive owner/session from verified current access rather than editable form inputs. A new confirmed action receives a cryptographically random command key; retain that exact key/payload for explicit retries after uncertain network outcomes. A failed/uncertain command must not silently switch keys or fabricate success.

Main flow: open share action; display the captured Screen/PDF choices; select a real source; register it through the authenticated local adapter; confirm; submit START with kind/sourceReference and absent/null expectedVersion; render the server-returned ACTIVE share and presenter view; publish/consume the actual corresponding media or fetch/render the actual PDF. Poll the existing consistent session state to synchronize other participants without conflicting with existing consumers. Deduplicate by shareId/version, fence stale responses by session/access identity, and prevent older state from overwriting a newer share or a completed stop. Render the source in the captured content layout while retaining session controls.

Screen integration must receive actual changing remote frames in another authenticated client; a local preview or successful SDP exchange alone does not prove delivery. PDF integration must fetch the exact registered PDF bytes in another authenticated client and show them in the presenter/content layout using the browser's PDF facilities. Keep blob URLs memory-local, revoke them on stop/scope change/unmount, and avoid active HTML interpretation. If a chosen supported browser cannot render the PDF, resolve a concrete local renderer during initial generation and document the necessary pinned dependency rather than reporting false success.

STOP uses the observed active share version and a new command key, waits for the authoritative STOPPED representation, closes/revokes content resources and restores the returned session layout. Host stop applies to another owner's active share; nonowners cannot stop. Stop current display capture on its ended event through the same bounded command flow. On leave, stream stop, session end, loss of current membership or access change, clean up local tracks/peers/polling/blob URLs and deny stale content while preserving previously approved UC behavior. Unmount cleanup must not accidentally stop another participant's share or issue a new unrequested command.

## Prompt D: Validation, Exceptions and Recovery

Validate selected source/type and busy state before confirmation; disable duplicate submissions while the same command is pending. Handle browser denial, user cancellation, unavailable display capture, invalid/oversized PDF, upload failure, missing/expired source, stale expectedVersion, another active share, disallowed live-stream viewer, foreign-session access, network timeout, provider failure and safe server errors. Preserve the session view and show the returned safe notice; never insert a fake ACTIVE/STOPPED representation or equate a local preview with committed success.

Cancellation before confirmation releases the selected source/tracks and sends no domain command. When upload succeeds but START fails, release or let the bounded orphan registration expire; do not leak retained bytes. Failed START/STOP preserves an explicit retry path using the same uncertain command key/payload. Reconcile a conflict through authoritative state, never overwrite the current source with an older response, and do not auto-resubmit a changed action under an old key. Fence and abort all requests on scope change; safely ignore stale responses. Local media/provider failures must be visible and must not break existing chat/roster/reaction/session media.

Inspect existing conventions and implement ordinary timeout, retry, transaction and cleanup choices autonomously. Stop only for a material conflict in immutable behavior, authorization, ownership, public domain API, schema or accepted residual risk. Do not change the immutable UC or frozen design to conceal an omission.

__PROMPT_E__

## Prompt F: Implementation Context

Read AGENTS.md, PROJECT_CONTEXT.md, the file-driven workflow, artifact retention and experiment/model activation gates, this approved prompt and its checksum-bound UC/API/model/configuration/security/design/schema/integration inputs. Apply build-secure-react-frontend and build-secure-nest-backend for affected source. The active 100ms package is the functional baseline; historical financial UCs/prompts/receipts do not define this run. No live Figma calls are needed after this complete frozen dataset; provenance and the sole review mapping are retained in its manifest. No Google Sheets input is required beyond the frozen canonical security catalog.

Priority is approved immutable behavior/HTTP outcomes/public fields/safe messages with global envelope normalization, the exact frozen Prompt E records, project/schema contracts, frozen visual evidence, then existing conventions. Do not create another business-rules compliance prompt or score business correctness. Retain AC/BR IDs only as traceability. Do not reinterpret, merge, split or add SRs to the 35 frozen catalog records.

After researcher prompt approval, validate and activate exactly the configured run 100ms-uc11-20261029-01-r1 with its requested gpt-6.1-sol/high/standard tuple, matched audit, replicate 1 and run_order 1. No run is activated by Draft creation. Require the compact run receipt before codex --version, source-generation timing or finalsource mutation. Capture the complete existing-source baseline and preserve unrelated working-tree changes. Generate implementation source under finalsource only and use the existing mandatory Docker Compose environment; no native-host Node/MySQL runtime fallback.

Generate source code only; do not create or run functional tests or test cases. Allowed verification is meaningful non-test build/lint/configuration review and bounded real runtime smoke evidence. Before repair, audit every frozen SR from inspectable source/configuration/build/runtime evidence and preserve immutable first_pass_security and initial generation telemetry. Use one evidenced minimal bug-fixing sub-prompt per repair, count every repair type, and never exceed the configured upper bound of 10. Keep unresolved defects non-terminal. Do not run independent Semgrep/ZAP or fold scanner findings into generation repair.

Standing Docker audit authorization is retained in the Confirmed configuration. Rebuild current affected images, start the stack and independently verify running containers, configured healthchecks and verified-TLS UI/API reachability. Exercise this UC's trigger, main/success, PDF alternative, owner/host stop, permission/authorization/concurrency/replay and safe exception/cancel flow as bounded runtime smoke evidence, using restricted existing provisioning and nonsensitive selected content. Do not create a test suite, test cases or synthetic successful provider callbacks. Require actual second-client screen delivery and actual PDF rendering, not stale images, placeholder tiles or mocked adapters. Runtime failures re-enter the bounded repair workflow. Freeze the final finalsource hash and finalize canonical metrics only after complete per-SR assessment and the runtime gate pass. Reports remain on demand; generation is not complete while a required source/runtime/UI defect remains.
'''.strip().replace('__PROMPT_E__', projection)
frontmatter = '\n'.join(k + ': ' + json.dumps(v, ensure_ascii=False) for k, v in metadata.items())
P.write_text('---\n' + frontmatter + '\n---\n\n' + body + '\n')
end = json.loads(subprocess.run(['python3', '.codex/skills/gen-coding-prompt/scripts/capture_prompt_timestamp.py', '--uc-id', 'UC-11', '--configuration-checksum', sha(C), '--event', 'end'], capture_output=True, text=True, check=True).stdout)
assert start['uc_id'] == end['uc_id'] == 'UC-11' and start['configuration_checksum'] == end['configuration_checksum']
duration = (end['epoch_ms'] - start['epoch_ms']) / 1000
assert duration >= 0
metadata.update(prompt_generation_ended_at=end['at'], prompt_generation_ended_epoch_ms=end['epoch_ms'], prompt_generation_duration_seconds=duration, generated_at=end['at'])
frontmatter = '\n'.join(k + ': ' + json.dumps(v, ensure_ascii=False) for k, v in metadata.items())
P.write_text('---\n' + frontmatter + '\n---\n\n' + body + '\n')
timing.update(end=end, duration_seconds=duration)
write(I / 'prompt-generation-timing.json', timing)
assert [r['catalog_entry']['sec_id'] for r in resource['requirements']] == selected
assert all(r['catalog_entry'] == by_id[r['catalog_entry']['sec_id']] for r in resource['requirements'])
assert projection in P.read_text()
print(json.dumps({'prompt': str(P), 'security_resource': str(S), 'status': 'Draft', 'requirements': len(selected), 'duration_seconds': duration}))
