"""Generate UC-14 Draft and exact-catalog resource; never activate a source run."""
import hashlib
import json
import subprocess
from pathlib import Path

I = Path('docs/02-construction/implementation/UC-14')
C = Path('docs/05-experiments/configurations/100ms-uc14-20261030-01.json')
D = Path('resource/figma-design-dataset/2026-10-30-100ms-uc14-001')
P = Path('docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md')
S = Path('docs/02-construction/security-resources/UC-14-security.json')
ROOT = Path('resource/project-specs/100ms-video-conferencing-and-live-streaming')

def sha(path):
    return 'sha256:' + hashlib.sha256(Path(path).read_bytes()).hexdigest()

def write(path, value):
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')

assert not P.exists() and not S.exists(), 'Do not overwrite a generated prompt/resource'
c = json.loads(C.read_text())
u = c['use_cases'][0]
receipt = json.loads((I / 'security-scope-activation.json').read_text())
timing = json.loads((I / 'prompt-generation-timing.json').read_text())
start = timing['start']
assert c['status'] == 'Confirmed'
assert receipt['configuration_checksum'] == start['configuration_checksum'] == sha(C)
assert sha(u['source_use_case']) == u['source_checksum']
assert u['figma_manifest_checksum'] == sha(D / 'manifest.json')
catalog = json.loads(Path('docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json').read_text())
by_id = {entry['sec_id']: entry for entry in catalog['requirements']}
assert len(by_id) == 50 and all(r['security_point'] == 1 for r in by_id.values())
selected = u['security_scope']['selected_sec_ids']
for sec in selected:
    for field in catalog['generation_contract']['source_fallback_policy']['required_prompt_e_fields']:
        value = by_id[sec].get(field)
        assert value is not None and value != '', (sec, field)
        assert not (isinstance(value, str) and any(t in value.lower() for t in ['not specified', 'not populated'])), (sec, field)

sources = [Path(u['source_use_case']), ROOT/'01-inception/api/api-preferences-update.md', ROOT/'01-inception/api/api-session-state.md', ROOT/'01-inception/api/common-contract.md', ROOT/'01-inception/uc/shared-domain-model.md', ROOT/'01-inception/uc/uc-02-join-a-session.md', ROOT/'ASSUMPTIONS.md', ROOT/'CONTEXT.md', ROOT/'SOURCE-PROVENANCE.json']
trace = ['BR-SESSION-LAYOUT-' + str(i).zfill(2) for i in range(1, 8)]
write(I/'prompt-input-adaptation.json', {
    'artifact_type': 'prompt-input-adaptation', 'uc_id': 'UC-14', 'input_alias': 'uc-014',
    'functional_baseline': '100ms-video-conferencing-and-live-streaming',
    'source_files': [{'path': str(p), 'checksum': sha(p)} for p in sources],
    'business_traceability': trace,
    'shared_contracts': ['UC-02 MutationGateway and A-19/A-20 trusted identity and atomic journal', 'UC-12/13/14 and UC-15 personal focus share one field-presence-guarded PreferenceService.update'],
    'approved_schema': 'docs/02-construction/implementation/UC-02/schema.json',
    'approved_normalization': {'success': 'HTTP 200 with data.media, data.view, data.sessionVersion in global envelope', 'errors': 'Preserve HTTP status and safe message in centralized error envelope', 'approval_required': False},
    'unresolved_decisions': []})
resource = {
    'artifact_type': 'security-coding-resource', 'uc_id': 'UC-14',
    'security_scope_activation': str(I/'security-scope-activation.json'),
    'configuration_artifact': str(C), 'configuration_checksum': sha(C),
    'catalog_revision': c['catalog_revision'], 'selection_mode': u['security_scope']['selection_mode'],
    'category_totals': u['security_scope']['category_totals'],
    'assets_and_boundaries': [
        {'asset': 'Personal view and media preferences', 'boundary': 'Untrusted layout/PiP/panel patch to authenticated self-only JOINED ownership; no cross-participant writes.'},
        {'asset': 'Session version, mutation receipt and immutable response', 'boundary': 'Serializable database transaction with session-first lock, canonical payload hash and scoped idempotency.'},
        {'asset': 'Joined layout, real media and side panels', 'boundary': 'Server-acknowledged view drives browser rendering; personal view must preserve transport/media lifecycle and other users.'}],
    'requirements': [{'sr_id': 'SR-UC-14-' + sec[4:], 'catalog_entry': by_id[sec], 'source_supplements': [], 'traceability': {'ac_br_ids': trace, 'layers': ['frontend', 'backend', 'configuration'], 'evidence_types': ['source', 'configuration', 'build', 'Docker runtime']}} for sec in selected],
    'assumptions': [], 'exclusions': [], 'residual_risk': []}
write(S, resource)
projection = subprocess.run(['python3', '.codex/skills/gen-security-coding-resource/scripts/render_prompt_e.py', '--uc-id', 'UC-14', '--selected', *selected], capture_output=True, text=True, check=True).stdout.rstrip()
metadata = {
    'artifact_type': 'security-coding-prompt', 'status': 'Draft', 'uc_id': 'UC-14', 'uc_name': 'Change Session Layout',
    'source_use_case': u['source_use_case'], 'source_use_case_checksum': u['source_checksum'],
    'functional_baseline': '100ms-video-conferencing-and-live-streaming',
    'prompt_input_adaptation': str(I/'prompt-input-adaptation.json'),
    'security_resource': str(S), 'security_point_selection_mode': u['security_scope']['selection_mode'],
    'security_scope_activation': str(I/'security-scope-activation.json'),
    'experiment_configuration_artifact': str(C), 'experiment_configuration_checksum': sha(C),
    'security_requirements_total': len(selected), 'schema_artifact': str(I/'schema.json'), 'schema_status': 'NoChangeRequired',
    'runtime_integration': str(I/'runtime-integration.json'),
    'figma_dataset_version': D.name, 'figma_manifest': str(D/'manifest.json'), 'figma_manifest_checksum': sha(D/'manifest.json'),
    'figma_inventory': str(I/'design-inventory.json'), 'figma_source': 'Four frozen layout collections: 6007:96234, 6012:102740, 6007:77656, 6012:78022; 147 snapshots',
    'google_sheets_source': 'not-applicable', 'unresolved_decisions': [],
    'prompt_generation_timing_method': 'system_timestamp_delta', 'prompt_generation_started_at': start['at'],
    'prompt_generation_started_epoch_ms': start['epoch_ms'], 'prompt_generation_timing_artifact': str(I/'prompt-generation-timing.json')}
body = r'''
# UC-14 Security Coding Prompt — Change Session Layout

## Prompt A: Backend API

Implement immutable 100ms UC-14 in the existing NestJS 11/TypeScript/TypeORM/MySQL source under finalsource/be. Read the complete checksum-bound inputs in UC-14/prompt-input-adaptation.json, particularly BR-SESSION-LAYOUT-01 through 07, API-PREFERENCES-UPDATE, API-SESSION-STATE, shared domain model, A-14, trusted identity A-19 and MutationGateway A-20/UC-02. Historical financial UC-014 is unrelated. Preserve existing features, immutable inputs and unrelated working-tree changes.

Reuse protected PATCH /api/v1/sessions/{sessionId}/participants/{participantId}/preferences, PreferencesService, PreferencePatchDto and SessionAuthGuard. Require verified registered/guest bearer identity and a nonempty Idempotency-Key of at most 256 characters. UUID path values identify session and the caller's own participant. Fresh updates require an existing non-ENDED session and the authenticated principal's own JOINED participant, with existing media/view rows. HOST has no permission to change another participant's personal view. The backend independently enforces ownership; never trust a browser-supplied principal or bind request objects wholesale to entities.

Request has no query fields. Preserve the complete shared PreferencePatch contract: optional nullable string microphoneDeviceId/cameraDeviceId/speakerDeviceId/virtualBackgroundId/focusedParticipantId; optional non-null layout in EQUAL_PROMINENCE, SIDEBAR, PRESENTER; optional non-null boolean pictureInPicture; optional sidePanel null or CHAT, PARTICIPANTS, SETTINGS. Existing device/background/focus rules remain intact. Reject wrong types, null layout/PiP, unknown fields and invalid enum values through global strict validation with HTTP 400. Omitted fields retain previous values. UC-14 clients send only the changed layout/PiP/panel fields.

For a supplied PRESENTER layout, require an ACTIVE ContentShare in the same session or reject HTTP 422 before writes. Set layout only when supplied. Compute effective PiP from the supplied boolean or prior value: true always clears sidePanel to null, even if a sidePanel is supplied in the same patch; false permits the supplied sidePanel or preserves the previous panel when omitted. Never restore a panel implicitly after PiP is disabled. Preserve personal focus, unrelated media/device/background values and every other participant's preferences. Both preference timestamps follow the existing single-operation contract.

Explicitly reuse approved UC-02 schema.json referenced by UC-14/schema.json: existing view_preferences.layout/picture_in_picture/side_panel, media_preferences, sessions.version, idempotency_records and mutation_responses. No new schema/entity/migration is required or approved. Retain existing SERIALIZABLE execution with the session locked before journal lookup/dispatch; exact deduplication scope principal/session/operation/key; canonical decoded method/path/body hash including field presence. Same-key/same-payload unexpired replay returns immutable original status/envelope before fresh domain preconditions, with no domain writes or version increment. Changed payload gives HTTP 409. Retain 24h replay semantics and atomic expired-record replacement. Fresh preference writes, updatedAt values, exactly one session.version increment, serialized result and receipt commit together. Roll back infrastructure failures, bound retries and protect version overflow.

Success domain payload is {media: MediaPreference, view: ViewPreference, sessionVersion: integer}. Return HTTP 200 {success:true,message:"Request completed.",data:{media,view,sessionVersion}} through the existing global response mechanism. ViewPreference has participantId, layout, focusedParticipantId, sidePanel, pictureInPicture and updatedAt; MediaPreference retains all fields in common-contract.md. Preserve HTTP 400/401/403/404/409/422/503 and safe message "The request could not be completed." through {success:false,statusCode,message,timestamp,path}. No endpoint-specific bypass or SQL/stack/token disclosure.

Reuse GET /api/v1/sessions/{sessionId}/state with existing authenticated joined-caller scope and optional reactionCursor. Preserve all public response fields, pagination/cursor behavior, status codes and read-only semantics: no preference creation, journal writes or session.version change. Its self media/view and active share provide authoritative hydration/reconciliation; it does not grant access to others' personal preferences.

## Prompt B: Frontend UI

Implement joined-session view controls and actual layouts in existing React 18/TypeScript/Vite/Tailwind pages/components under finalsource/fe. Frozen dataset 2026-10-30-100ms-uc14-001 is the complete visual target; manifest checksum is in frontmatter and exact node inventory is in UC-14/design-inventory.json. Resolve the full manifest: live-stream desktop 6007:96234 (45 snapshots), live-stream mobile 6012:102740 (24), conference desktop 6007:77656 (38), conference mobile 6012:78022 (40), total 147. Preserve explicit inherited snapshot paths and their checksum-bound provenance. Never select a representative subset or call live Figma during implementation.

Read local design contexts, metadata, asset maps, screenshots/exports and full component hierarchies for every required state. Reconstruct all visible nodes/groups using code and raw assets; do not embed full reference screenshot/export as the application UI. Use frozen local fonts/tokens, authentic aspect ratios, tile/crop geometry, overlays, icons, controls, participant labels, carousels, shared-content composition, side panels, responsive spacing and all captured peer-count variants. Header/title specimens are retained design evidence rather than invented interactive screens. Dynamic participant names/media/counts/content and acknowledged personal preferences remain real application data. Design portraits are reference fixtures, not evidence of live media delivery.

Provide the captured layout choices corresponding to EQUAL_PROMINENCE, SIDEBAR and PRESENTER, PiP toggle, and CHAT/PARTICIPANTS/SETTINGS panel open/close. Reuse existing joined BroadcastPage/ConferencePage, SessionPanels, device settings, content sharing and media components; session-kind and responsive variants derive from existing routing/state. PRESENTER is available only with active shared content; the backend still decides acceptance. Reconstruct all captured states in an isolated deterministic reference mode when needed, and exercise the same production layout components with authenticated runtime data. A static reference route alone is insufficient implementation evidence.

Use semantic keyboard-focusable buttons, accessible names, selected/expanded/busy state and focus management for menus/panels. Preserve established UC-backed controls and existing safe behavior. Figma-only controls remain visual-only without invented APIs/navigation. When a required loading/error/control is absent, add only the smallest token-consistent element and record that inference downstream; a detailed mapping is needed only for an inference/mismatch, never as a researcher approval gate. Require 100% visible-node structural coverage and deterministic screenshot similarity >=0.90 at the exact reference viewport dimensions across the frozen state inventory.

## Prompt C: Frontend Logic and API Integration

Implement one scoped view-preference state flow using existing typed Axios preference client, SessionAccess and session-state hydration. Tighten ViewPreference types to declared enums without changing wire fields. Keep bearer tokens in existing scoped memory, never logs/localStorage/URLs. Derive self participant/session from authenticated state, never editable client identity fields. Hydrate view from API-SESSION-STATE and render the returned preferences on entry, including panel and PiP. The UC is joined-only; do not add a preview preference API.

On opening controls, display the current committed selection. A layout selection submits only {layout}; PiP submits {pictureInPicture}; panel open/close submits {sidePanel: valueOrNull}. Consume normalized data.view and data.sessionVersion, then apply the acknowledged layout/PiP/panel to the actual joined interface. Preserve other fields and media preferences; do not send stale copies of the whole shared patch. A supplied true PiP clears panels according to the returned view. While PiP remains true, panel commands cannot cause a visible open panel against the authoritative result; disabling PiP and selecting a panel may use a single explicit atomic patch when the UI action requires it. Never infer a panel restoration on PiP exit.

Render EQUAL_PROMINENCE as the captured equal tile arrangements, SIDEBAR as the captured main/strip arrangement, and PRESENTER as captured active-content composition. Render responsive in-application picture-in-picture composition from the returned flag. The PiP requirement can be satisfied by the captured in-app view; browser-native window PiP is not a prerequisite or permission to introduce another persisted flag. Preserve camera/audio/content tracks, sender/subscriber connections, background processing and device selections while rearranging nodes; do not reacquire media or simulate provider outcomes. Reparent/rebind video surfaces carefully to retain playback and avoid duplicate audio. Do not generate synthetic people/counts in the live flow to fill a design.

Use a fresh cryptographically random intent key per new user command. Serialize conflicting view mutations and disable duplicate submits while pending; retry an uncertain command only with the exact body/key. Scope async responses to principal/session/participant and ignore stale completions after unmount or identity change. Compare session versions so polling cannot overwrite newer acknowledgment, and ensure personal preference commands do not discard unrelated session fields. Reconcile via readSessionState after uncertain outcomes before a different action. Read-only refresh must not silently issue writes.

Keep the previously committed visible layout throughout pending and failed updates. Apply returned view only after successful acknowledgment, and avoid closing a panel prematurely if its closing mutation fails. Distinguish transient UI menu-open state from persisted sidePanel. If active share disappears after PRESENTER was accepted, handle absent content safely without an unsolicited preference mutation or invented server rule; reject a fresh PRESENTER selection without active share and let authoritative responses govern future changes.

## Prompt D: Validation and Error Handling

Enforce the declared client enum/boolean/panel types before calling the API. Never translate display labels into undeclared values. Backend authorization and atomic preconditions are authoritative. Show pending feedback in the existing view controls, disable incompatible commands and keep the previous acknowledged selection visibly active. Empty participant/media/share states must render honestly and retain captured hierarchy where applicable.

EF-1: on timeout, network failure or any returned rejection, display safe failure near the view controls and retain the previous layout/PiP/panel. Handle 400 malformed patch, 401 expired access, 403 wrong owner/session, 404 unavailable session, 409 changed intent payload, 422 ended session or missing active presenter share, and 503 transient infrastructure failure. Do not leak internal error details, claim success from a click or reset the view to a default on failure. Retrying uncertain outcomes keeps exact body/key; changing intent needs reconciliation and a new key. Bound retries/timeouts and release request/UI resources on teardown without stopping unrelated live media.

Cover the basic flow (open controls, choose layout, submit, receive view, render), AF-1 PiP and panel clearing, AF-2 panel open/close and responsive adjustment, and EF-1 failed update retaining prior state. Keep existing chat/participant/settings functionality within its approved contract. Do not add spotlight, moderation or a shared-layout policy; preferences are personal and cannot change other participants' layouts.

__PROMPT_E__

## Prompt F: Implementation Context and Completion

Read AGENTS.md, PROJECT_CONTEXT.md, file-driven workflow, artifact policy and experiment/model gates. The checksum-bound 100ms UC/API/shared-model inputs control behavior, HTTP status, business fields and safe messages with approved global envelopes. Prompt E is the exact frozen security intervention; the referenced dataset controls visuals. Explicitly reuse approved compatible UC-02 schema via UC-14/schema.json. Apply build-secure-react-frontend and build-secure-nest-backend for affected source and preserve unrelated changes/evidence. No new dependency, hosted service or provider is required for personal layout; complete this using existing stack and real media lifecycle.

After explicit researcher approval of this Draft, activate exactly configured run 100ms-uc14-20261030-01-r1: gpt-6.1-sol, high, standard, matched audit, replicate_index 1, run_order 1. Validate the configured model projection and compact run receipt before codex --version, source timing or mutation. The security receipt does not activate a source run. Record the current working-source baseline separately from UC-specific generation.

Generate source only under finalsource; do not create or run functional tests/test cases. Use permitted build/lint/configuration checks and bounded runtime smoke evidence. Invoke audit-generation-metrics and freeze first_pass_security plus initial generation telemetry before any repair. Each of 35 frozen SRs requires exactly one met/unmet/not_evaluable assessment backed by inspectable source/configuration/build/runtime, with matching category/overall totals. Prompt text is not evidence. Keep requested model assignments separate from observed runtime telemetry and never estimate missing tokens.

For each evidenced defect use one minimal bug-fixing sub-prompt and append repair telemetry, preserving first-pass evidence. The total cap is 10 repairs across all defect classes; unresolved defects at the cap remain non-terminal. Do not run independent Semgrep/ZAP or incorporate scanner findings into generation repair. Retain standing researcher Docker audit authorization. Docker Compose v2 is mandatory; rebuild current affected images, verify containers and healthchecks separately from TLS-verified UI/API reachability. Never substitute native-host Node/MySQL execution or stale images.

Exercise actual authenticated UC trigger/main/success/PiP/panel/exception behavior as bounded runtime smoke without test cases. Include presenter with/without real active content share, null/enum validation, self-only authorization, omitted-field preservation, personal isolation, atomic version/journal replay, rejection rollback and read-only state refresh. Demonstrate that changing layout keeps actual established media tracks/connections and device/background preferences. Deterministic design fixtures establish visual fidelity only, not real remote delivery. Record exactly what the runtime supports; never fabricate media evidence.

Verify all frozen visual states with retained runtime screenshots, complete structural coverage and >=0.90 deterministic similarity. Re-enter counted repair for evidenced flow/UI/runtime failures. Only after complete SR assessment and passing runtime/visual gates freeze finalsource hash and finalize canonical experiment JSON, including original prompt timing endpoints. Keep unmet required flows/environment gates non-terminal; researcher-readable reports are rendered only on request.
'''.strip().replace('__PROMPT_E__', projection)

def persist():
    P.write_text('---\n' + '\n'.join(k + ': ' + json.dumps(v, ensure_ascii=False) for k, v in metadata.items()) + '\n---\n\n' + body + '\n')

persist()
end = json.loads(subprocess.run(['python3', '.codex/skills/gen-coding-prompt/scripts/capture_prompt_timestamp.py', '--uc-id', 'UC-14', '--configuration-checksum', sha(C), '--event', 'end'], capture_output=True, text=True, check=True).stdout)
assert start['uc_id'] == end['uc_id'] == 'UC-14' and start['configuration_checksum'] == end['configuration_checksum']
duration = (end['epoch_ms'] - start['epoch_ms']) / 1000
assert duration >= 0
metadata.update(prompt_generation_ended_at=end['at'], prompt_generation_ended_epoch_ms=end['epoch_ms'], prompt_generation_duration_seconds=duration, generated_at=end['at'])
persist()
timing.update(end=end, duration_seconds=duration)
write(I/'prompt-generation-timing.json', timing)
assert projection in P.read_text()
assert [r['catalog_entry']['sec_id'] for r in resource['requirements']] == selected
assert all(r['catalog_entry'] == by_id[r['catalog_entry']['sec_id']] for r in resource['requirements'])
prep = json.loads((I/'preparation.json').read_text())
prep.update(status='AwaitingPromptApproval', current_step='2 — security coding prompt Draft ready for researcher approval', updated_at=end['at'], security_scope_activation_created=True, prompt_generation_started=True, prompt_generation_completed=True, prompt_artifact=str(P), security_resource=str(S), prompt_generation_duration_seconds=duration, next_action='Researcher explicitly approves UC-14 Draft; then activate configured run before source generation.')
write(I/'preparation.json', prep)
integration = json.loads((I/'runtime-integration.json').read_text())
integration.update(status='FeasibleForPromptDraft', design_dataset=D.name, feasibility_resolution='Complete 147-snapshot frozen dataset validated. Existing PreferenceService, schema, API client and media lifecycle suffice; implement personal in-app PiP/layout composition without a new provider or schema. Docker preparation PASS remains availability evidence only.')
write(I/'runtime-integration.json', integration)
print(json.dumps({'prompt': str(P), 'resource': str(S), 'status': 'Draft', 'requirements': len(selected), 'duration_seconds': duration}))
