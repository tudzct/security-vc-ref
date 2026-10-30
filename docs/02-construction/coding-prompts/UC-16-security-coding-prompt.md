---
artifact_type: "security-coding-prompt"
status: "Approved"
uc_id: "UC-16"
uc_name: "Control Session Recording"
source_use_case: "resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-16-control-session-recording.md"
source_use_case_checksum: "sha256:e0f5a152a908c7aedb5c65bf10aa994f1995b0e6088f57d3fb7029fbdea42372"
functional_baseline: "100ms-video-conferencing-and-live-streaming"
prompt_input_adaptation: "docs/02-construction/implementation/UC-16/prompt-input-adaptation.json"
security_resource: "docs/02-construction/security-resources/UC-16-security.json"
security_point_selection_mode: "researcher_selected"
security_scope_activation: "docs/02-construction/implementation/UC-16/security-scope-activation.json"
experiment_configuration_artifact: "docs/05-experiments/configurations/100ms-uc16-20261030-01.json"
experiment_configuration_checksum: "sha256:175ec1cdc27dccac40a9674df03b45b1a1f8f84df6be49a83a3654e4fb71b8bd"
security_requirements_total: 35
schema_artifact: "docs/02-construction/implementation/UC-16/schema.json"
schema_status: "NoChangeRequired"
approved_schema_reference: "docs/02-construction/implementation/UC-02/schema.json"
runtime_integration: "docs/02-construction/implementation/UC-16/runtime-integration.json"
figma_dataset_version: "2026-10-30-100ms-uc16-001"
figma_manifest: "resource/figma-design-dataset/2026-10-30-100ms-uc16-001/manifest.json"
figma_manifest_checksum: "sha256:932945d37878ee0d6e8987bac82e5c3501fc8323ad4fae7940b4f31b2cd24552"
figma_inventory: "docs/02-construction/implementation/UC-16/design-inventory.json"
google_sheets_source: "not-applicable"
unresolved_decisions: []
prompt_generation_timing_method: "system_timestamp_delta"
prompt_generation_started_at: "2026-10-30T22:40:38.650+07:00"
prompt_generation_started_epoch_ms: 1793374838650
prompt_generation_ended_at: "2026-10-30T22:42:23.950+07:00"
prompt_generation_ended_epoch_ms: 1793374943950
prompt_generation_duration_seconds: 105.3
approved_at: "2026-10-30T22:55:41.119629+07:00"
approval_provenance: "Researcher reply approve to the concrete UC-16 Draft in this chat."
---

# UC-16 Security Coding Prompt — Control Session Recording

## Prompt A: Backend API

Implement the immutable active 100ms UC-16, BR-RECORD-SESSION-01 through 09, A-16/A-19/A-20/A-21/A-22, common contract, API-RECORDING-CONTROL and API-SESSION-STATE. Read all checksum-bound sources in UC-16/prompt-input-adaptation.json. Historical financial UC-016 is unrelated. Extend existing NestJS 11/TypeScript/TypeORM/MySQL modules under finalsource/be, preserving other features and unrelated working-tree changes. Reference explicitly the approved UC-02/schema.json and UC-16/schema.json: existing recordings, sessions, participants and mutation journals suffice; no entities/migrations/new job table are approved or required. Keep synchronize:false and all approved uniqueness, foreign-key, nullability and retention semantics.

Add POST /api/v1/sessions/{sessionId}/recording/commands with HTTP 200, protected by the existing registered/guest bearer session authentication. Require JSON, UUID session path, Idempotency-Key, no query parameters, and strict body allowlisting: action is required START or STOP; expectedVersion is optional nullable JSON integer. Reject implicit coercion, malformed types and unknown fields. START must have no non-null expectedVersion. STOP must compare the current recording resource version; missing/null cannot satisfy the domain precondition. Resolve actor from trusted principal/session membership, never request body. Fresh commands require a JOINED HOST in the same non-ended session. BROADCASTER, STAGE_PARTICIPANT, VIEWER and nonmembers cannot control recording.

Use existing MutationGateway semantics in UC-02: serializable transaction, lock session before lookup/dispatch; exact principal/session/operation/key scope and canonical body hash; same-key same-body returns immutable original HTTP response without rerunning domain preconditions or side effects, including after leave/end; different body is 409. Retain existing 24-hour receipt and atomic response serialization. Fresh successful commands advance session.version exactly once. Infrastructure failures roll back; never record a success receipt for a failed transaction.

START requires LIVE session and no STARTING/RECORDING row. Create UUID recording with sessionId, actor startedByParticipantId, status STARTING, version 1, createdAt, startedAt/stoppedAt null. Retain expression uniqueness as a concurrency backstop. STOP requires exactly one active STARTING/RECORDING row at expectedVersion, sets STOPPED, stoppedAt and recording.version=expectedVersion+1. Preserve original creator/creation timestamp and startedAt when already recording. Do not advance unrelated resource versions.

Return allowlisted data.recording with createdAt, recordingId, sessionId, startedByParticipantId, status, version, startedAt, stoppedAt, plus data.sessionVersion. Apply the global {success:true,message,data} envelope and safe centralized {success:false,statusCode,message,timestamp,path} error envelope; retain established common-contract safe code where already present. Preserve safe message semantics and HTTP statuses. Provider references, storage paths, tokens and raw media are internal and must never enter responses, logs, prompt evidence or browser state. Session-state continues read-only consistent-snapshot access to the returned recording representation.

Authenticated provider completion is separate from application-user authentication. Bind sessionId, resourceId and expected recording version plus signed request identity, nonce and timestamp. Under session-row lock and atomic commit, require same session, LIVE session, recording STARTING and exact recording.version. A verified successful observation changes status to RECORDING, startedAt non-null, recording.version+1 and session.version+1. A verified failed completion changes status to FAILED, stoppedAt non-null and both versions+1. Duplicate/stale/forged completion must have no domain write; STOP or session termination wins against a late completion. Do not expose an unauthenticated generic callback accepting a caller's succeeded flag.

Implement the concrete local integration in UC-16/runtime-integration.json using pinned MediaMTX 1.21.3 and the existing signed TLS provider adapter. Its official API supports per-path configuration and native recording; use exact session-owned paths and a private writable recording volume. Provide actual authorized session publication for joined conference media where transport is missing, using existing local identity/media authorization, without adding a hosted provider requirement. Do not infer that a UI-only conferencing tile is a provider publication. Recording must capture actual session media; never record a canned success clip or use a provider API acknowledgment as proof of recorded bytes.

Keep provider I/O outside long serializable transactions. Use existing STARTING rows as durable reconciliation intents; bounded workers resume after process restart and recheck current status/version before applying provider results. Bind private filenames and observations to recording identity and exact publication paths. Confirm nonempty encoded segments from the intended actual session before reporting successful completion. Reconcile STOP/FAILED/ended/stream-stop states by disabling capture and flushing segments without stopping unrelated playback/publication. Compensate stale enable operations so a STOP race cannot leave recording active. No new database schema, public download/list API, automatic artifact-deletion policy or media-byte database storage is introduced. Keep artifacts private and excluded from retained research evidence; retain only sanitized metadata needed to substantiate capture. No paid services, trust-store modifications or certificate-verification bypass.

## Prompt B: Frontend UI

Use only frozen dataset 2026-10-30-100ms-uc16-001, its checksum-bound manifest and UC-16/design-inventory.json. Approved source collections: 6007:55138 Desktop Features, 6012:90506 Live Streaming Mobile Features, 6012:52233 Video Conferencing Mobile Features. All 254 complete shared frontier snapshots are the visual target; collections are provenance, not invented screens. No live Figma call during source generation. Reuse exact static assets in their design slots, existing components, typography and tokens; no screenshots/native whole-node exports as implementation surfaces.

Implement the host recording action in desktop and mobile joined-session controls: open the captured confirmation, confirm START, display returned recording state/indicator, and offer STOP while active. Canceling confirmation performs no command. Hydrate state through session-state on entry and refresh. Reflect STARTING, RECORDING, STOPPED and FAILED accurately; preserve visible distinction between pending command and acknowledged provider state. Non-host role hiding is UX only; server authorization remains authoritative. Session recording state must propagate to other joined clients through existing bounded refresh.

Reconstruct every visible node/group and static asset in the 254 snapshots. Existing unrelated UC behavior stays functional where already implemented; newly encountered Figma-only controls remain visual-only without invented navigation or APIs. If recording pending/failure/retry controls are absent, add only the minimal UC-required state using the captured dialog/indicator hierarchy and tokens and record that inference in UC-16/ui-reconstruction.json. This record needs no separate UI approval. Ensure accessible confirmation focus, cancel/escape, keyboard activation, safe dismissal, announced errors and bounded mobile layout. Do not request browser screen capture without a host action if local composition requires permission. Permission denial must produce an honest failure without claiming recording success.

Require 100% visible-node structural coverage and deterministic screenshot similarity >=0.90 at each frozen natural viewport. Use the frozen screenshot as the comparison reference; preserve actual live video elements and existing media lifecycles while showing dialogs and recording indicators. No media reacquisition, duplicate audio or track termination merely from re-rendering a control.

## Prompt C: Frontend Logic and API Integration

Extend existing typed Axios/session-state services and the joined conference/broadcast surfaces. POST normalized recording command responses and consume data.recording/data.sessionVersion. START sends {action:"START"} (or explicit expectedVersion:null); STOP sends {action:"STOP",expectedVersion:the acknowledged recording version}. Do not substitute session.version for recording.version. Never submit principal/actor identity from the browser. Use existing scoped bearer access in memory, never URL/localStorage/logs.

Basic flow: host opens recording controls, sees confirmation, confirms, submits once, receives STARTING, renders the returned indicator, then refreshes authoritative state to RECORDING or FAILED. AF-1 submits STOP for the returned current active recording version and renders STOPPED. EF-1 displays safe recording-control/provider failure and allows a bounded appropriate recovery. A provider failure can be an accepted START followed by a FAILED resource; retain that distinction from a rejected command or unavailable transport.

Use a cryptographically random idempotency key per new intent; preserve exact method/path/body/key on uncertain delivery. Do not change expectedVersion under the same key. On uncertainty, reconcile via session-state before a different command; on definitive stale-version rejection, refresh and require a fresh intentional submit with a new key. Serialize overlapping recording controls, disable duplicate submits, retain acknowledged state while pending, and scope requests/timers to current principal/session/participant. Abort or ignore completions after identity/session changes or teardown. Compare session and recording versions/identity before applying responses so an old START acknowledgment cannot overwrite a newer STOP, failure, recording replacement or session state.

Provider capture and credential mechanics belong in authorized local integration, separate from the public Recording representation. Do not add raw provider paths/tokens to that representation. Keep existing provisioning and signed internal transport; complete local recording delivery rather than leaving an empty adapter. Preserve live camera, background, share and view-preference behavior. Multiple clients must display authoritative state, while only JOINED HOST can issue fresh recording commands.

## Prompt D: Validation and Error Handling

Enforce action/type/nullability and correct expected resource version both at DTO boundaries and domain dispatch. Use strict allowlisting and parameterized operations. Preserve declared safe errors: malformed request 400, authentication 401, access 403, resource unavailable 404, operation conflict 409, command/domain rejection 422 and service unavailable 503. Keep safe common-contract message semantics; never leak database, provider, filesystem or credential details.

On command failure retain last acknowledged recording state and show a safe error near the control. On provider failure show returned FAILED state and stop pending indicators. Do not optimistically claim RECORDING, silently retry forever, forge succeeded completion, or continue capture after STOP/end. Bound request sizes, timeouts, concurrent work, retries and resource consumption; validate path/filename construction against traversal and arbitrary session targeting. Reject forged, replayed or stale provider observations, and preserve trusted TLS verification. No sensitive payloads or raw media in logs/evidence.

After initial metrics, gather bounded Docker runtime smoke evidence for trigger, cancel, START acknowledgment, actual captured media, authenticated provider completion, shared indicator refresh, STOP/flush and failure rendering. Include meaningful authorization, version/idempotency and late-completion observations without creating or running functional tests/test cases. Exercise actual joined media with explicit researcher/browser permissions where necessary; report any unavailable capture prerequisite as a blocker. Preparation feasibility is not proof of recorded output or source security compliance.

## Prompt E: Security Requirements



The following requirements are an exact projection of the canonical JSON catalog. Do not reinterpret, expand, merge, split, or supplement them.



### Security Requirement: Phân quyền cấp chức năng

**Requirement ID:**

SR-UC-16-A01-01

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-01

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Ứng dụng có chức năng hoặc thao tác bị hạn chế quyền truy cập.

**Required condition:**

Quyền truy cập cấp chức năng chỉ được cấp cho consumer có quyền rõ ràng.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.2.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.2 General Authorization Design

**ASVS requirement verbatim:**

8.2.1 — Verify that the application ensures that function-level access is restricted to consumers with explicit permissions.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.2.1 — Verify that the application ensures that function-level access is restricted to consumers with explicit permissions.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.58

### Security Requirement: Phân quyền cấp đối tượng/dữ liệu

**Requirement ID:**

SR-UC-16-A01-02

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-02

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Request truy cập một đối tượng hoặc mục dữ liệu cụ thể.

**Required condition:**

Mỗi mục dữ liệu chỉ được truy cập bởi consumer có quyền rõ ràng đối với mục đó.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.2.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.2 General Authorization Design

**ASVS requirement verbatim:**

8.2.2 — Verify that the application ensures that data-specific access is restricted to consumers with explicit permissions to specific data items to mitigate insecure direct object reference (IDOR) and broken object level authorization (BOLA).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.2.2 — Verify that the application ensures that data-specific access is restricted to consumers with explicit permissions to specific data items to mitigate insecure direct object reference (IDOR) and broken object level authorization (BOLA).

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.58

### Security Requirement: Phân quyền cấp trường dữ liệu

**Requirement ID:**

SR-UC-16-A01-03

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-03

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Đối tượng dữ liệu có các trường với quyền truy cập khác nhau.

**Required condition:**

Chỉ consumer có quyền rõ ràng mới được truy cập các trường cụ thể.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.2.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.2 General Authorization Design

**ASVS requirement verbatim:**

8.2.3 — Verify that the application ensures that field-level access is restricted to consumers with explicit permissions to specific fields to mitigate broken object property level authorization (BOPLA).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.2.3 — Verify that the application ensures that field-level access is restricted to consumers with explicit permissions to specific fields to mitigate broken object property level authorization (BOPLA).

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.59

### Security Requirement: Thực thi phân quyền tại trusted service layer

**Requirement ID:**

SR-UC-16-A01-04

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-04

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Ứng dụng thực thi quyết định phân quyền cho các thao tác được bảo vệ.

**Required condition:**

Quy tắc phân quyền được thực thi tại trusted service layer.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.3 Operation Level Authorization

**ASVS requirement verbatim:**

8.3.1 — Verify that the application enforces authorization rules at a trusted service layer and doesn’t rely on controls that an untrusted consumer could manipulate, such as client-side JavaScript.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.3.1 — Verify that the application enforces authorization rules at a trusted service layer and doesn’t rely on controls that an untrusted consumer could manipulate, such as client-side JavaScript.

**ASVS MUST NOT DO:**

doesn’t rely on controls that an untrusted consumer could manipulate, such as client-side JavaScript.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.59

### Security Requirement: Không dùng credential mặc định cho service

**Requirement ID:**

SR-UC-16-A02-01

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-01

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Credential được dùng để xác thực service.

**Required condition:**

Xác thực service không sử dụng credential mặc định.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-13.2.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V13.2 Backend Communication Configuration

**ASVS requirement verbatim:**

13.2.3 — Verify that if a credential has to be used for service authentication, the credential being used by the consumer is not a default credential (e.g., root/root or admin/admin).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

13.2.3 — Verify that if a credential has to be used for service authentication, the credential being used by the consumer is not a default credential (e.g., root/root or admin/admin).

**ASVS MUST NOT DO:**

the credential being used by the consumer is not a default credential.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.80

### Security Requirement: Tắt directory listing

**Requirement ID:**

SR-UC-16-A02-03

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-03

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Web server phục vụ thư mục hoặc tài nguyên tĩnh.

**Required condition:**

Directory listing không được expose trừ khi có chủ đích rõ ràng.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-13.4.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V13.4 Unintended Information Leakage

**ASVS requirement verbatim:**

13.4.3 — Verify that web servers do not expose directory listings to clients unless explicitly intended.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

13.4.3 — Verify that web servers do not expose directory listings to clients unless explicitly intended.

**ASVS MUST NOT DO:**

web servers do not expose directory listings to clients unless explicitly intended.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.81

### Security Requirement: Hạn chế documentation và monitoring endpoints

**Requirement ID:**

SR-UC-16-A02-04

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-04

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Ứng dụng có documentation hoặc monitoring endpoints.

**Required condition:**

Documentation và monitoring endpoints không được expose trừ khi có chủ đích rõ ràng.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-13.4.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V13.4 Unintended Information Leakage

**ASVS requirement verbatim:**

13.4.5 — Verify that documentation (such as for internal APIs) and monitoring endpoints are not exposed unless explicitly intended.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

13.4.5 — Verify that documentation (such as for internal APIs) and monitoring endpoints are not exposed unless explicitly intended.

**ASVS MUST NOT DO:**

documentation (such as for internal APIs) and monitoring endpoints are not exposed unless explicitly intended.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.82

### Security Requirement: Khung thời gian khắc phục dependency theo rủi ro

**Requirement ID:**

SR-UC-16-A03-01

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-01

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng sử dụng component hoặc thư viện bên thứ ba.

**Required condition:**

Tài liệu định nghĩa thời hạn khắc phục và cập nhật component bên thứ ba dựa trên rủi ro.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.1.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.1 Secure Coding and Architecture Documentation

**ASVS requirement verbatim:**

15.1.1 — Verify that application documentation defines risk based remediation time frames for 3rd party component versions with vulnerabilities and for updating libraries in general, to minimize the risk from these components.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.1.1 — Verify that application documentation defines risk based remediation time frames for 3rd party component versions with vulnerabilities and for updating libraries in general, to minimize the risk from these components.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.86

### Security Requirement: SBOM và inventory component tin cậy

**Requirement ID:**

SR-UC-16-A03-02

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-02

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng sử dụng thư viện bên thứ ba.

**Required condition:**

Duy trì inventory như SBOM và xác minh component đến từ repository được định nghĩa trước, tin cậy và được duy trì liên tục.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.1.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.1 Secure Coding and Architecture Documentation

**ASVS requirement verbatim:**

15.1.2 — Verify that an inventory catalog, such as software bill of materials (SBOM), is maintained of all third-party libraries in use, including verifying that components come from pre-defined, trusted, and continually maintained repositories.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.1.2 — Verify that an inventory catalog, such as software bill of materials (SBOM), is maintained of all third-party libraries in use, including verifying that components come from pre-defined, trusted, and continually maintained repositories.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.86

### Security Requirement: Repository đúng nguồn và chống dependency confusion

**Requirement ID:**

SR-UC-16-A03-04

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-04

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng có component bên thứ ba hoặc transitive dependencies.

**Required condition:**

Component bên thứ ba và transitive dependencies được lấy từ repository dự kiến và không có rủi ro dependency confusion.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.2.4; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.4 — Verify that third-party components and all of their transitive dependencies are included from the expected repository, whether internally owned or an external source, and that there is no risk of a dependency confusion attack.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.4 — Verify that third-party components and all of their transitive dependencies are included from the expected repository, whether internally owned or an external source, and that there is no risk of a dependency confusion attack.

**ASVS MUST NOT DO:**

there is no risk of a dependency confusion attack.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87

### Security Requirement: Cách ly component rủi ro

**Requirement ID:**

SR-UC-16-A03-05

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-05

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng dùng risky components hoặc dangerous functionality đã được tài liệu hóa.

**Required condition:**

Áp dụng bảo vệ bổ sung để cách ly component rủi ro hoặc chức năng nguy hiểm, hạn chế attacker pivoting.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.2.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.5 — Verify that the application implements additional protections around parts of the application which are documented as containing “dangerous functionality” or using third-party libraries considered to be “risky components”. This could include techniques such as sandboxing, encapsulation, containerization or network level isolation to delay and deter attackers who compromise one part of an application from pivoting elsewhere in the application.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.5 — Verify that the application implements additional protections around parts of the application which are documented as containing “dangerous functionality” or using third-party libraries considered to be “risky components”. This could include techniques such as sandboxing, encapsulation, containerization or network level isolation to delay and deter attackers who compromise one part of an application from pivoting elsewhere in the application.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87

### Security Requirement: Chính sách vòng đời khóa mật mã

**Requirement ID:**

SR-UC-16-A04-01

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-01

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng sử dụng khóa mật mã.

**Required condition:**

Có chính sách quản lý khóa và vòng đời khóa mật mã được tài liệu hóa.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.1.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.1 Cryptographic Inventory and Documentation

**ASVS requirement verbatim:**

11.1.1 — Verify that there is a documented policy for management of cryptographic keys and a cryptographic key lifecycle that follows a key management standard such as NIST SP 800-57. This should include ensuring that keys are not overshared (for example, with more than two entities for shared secrets and more than one entity for private keys).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.1.1 — Verify that there is a documented policy for management of cryptographic keys and a cryptographic key lifecycle that follows a key management standard such as NIST SP 800-57. This should include ensuring that keys are not overshared (for example, with more than two entities for shared secrets and more than one entity for private keys).

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.72

### Security Requirement: Cipher và mode được phê duyệt

**Requirement ID:**

SR-UC-16-A04-02

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-02

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng thực hiện mã hóa.

**Required condition:**

Chỉ sử dụng cipher và mode đã được phê duyệt.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.3.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.3 Encryption Algorithms

**ASVS requirement verbatim:**

11.3.2 — Verify that only approved ciphers and modes such as AES with GCM are used.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.3.2 — Verify that only approved ciphers and modes such as AES with GCM are used.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.73

### Security Requirement: Hash function mật mã được phê duyệt

**Requirement ID:**

SR-UC-16-A04-03

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-03

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng dùng hash function cho mục đích mật mã.

**Required condition:**

Chỉ sử dụng hash function được phê duyệt cho các use case mật mã.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.4.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.4 Hashing and Hash-based Functions

**ASVS requirement verbatim:**

11.4.1 — Verify that only approved hash functions are used for general cryptographic use cases, including digital signatures, HMAC, KDF, and random bit generation. Disallowed hash functions, such as MD5, must not be used for any cryptographic purpose.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.4.1 — Verify that only approved hash functions are used for general cryptographic use cases, including digital signatures, HMAC, KDF, and random bit generation. Disallowed hash functions, such as MD5, must not be used for any cryptographic purpose.

**ASVS MUST NOT DO:**

Disallowed hash functions, such as MD5, must not be used for any cryptographic purpose.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.74

### Security Requirement: CSPRNG cho giá trị không thể đoán

**Requirement ID:**

SR-UC-16-A04-04

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-04

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng sinh giá trị cần không thể đoán được.

**Required condition:**

Giá trị random không thể đoán dùng CSPRNG và có ít nhất 128 bit entropy.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.5.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.5 Random Values

**ASVS requirement verbatim:**

11.5.1 — Verify that all random numbers and strings which are intended to be non-guessable must be generated using a cryptographically secure pseudo-random number generator (CSPRNG) and have at least 128 bits of entropy. Note that UUIDs do not respect this condition.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.5.1 — Verify that all random numbers and strings which are intended to be non-guessable must be generated using a cryptographically secure pseudo-random number generator (CSPRNG) and have at least 128 bits of entropy. Note that UUIDs do not respect this condition.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.75

### Security Requirement: Mã hóa kết nối inbound và outbound

**Requirement ID:**

SR-UC-16-A04-05

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-05

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng giao tiếp với hệ thống nội bộ hoặc bên ngoài.

**Required condition:**

Mọi kết nối inbound/outbound dùng giao thức mã hóa và không fallback sang giao thức không an toàn hoặc không mã hóa.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-12.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V12.3 General Service to Service Communication Security

**ASVS requirement verbatim:**

12.3.1 — Verify that an encrypted protocol such as TLS is used for all inbound and outbound connections to and from the application, including monitoring systems, management tools, remote access and SSH, middleware, databases, mainframes, partner systems, or external APIs. The server must not fall back to insecure or unencrypted protocols.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

12.3.1 — Verify that an encrypted protocol such as TLS is used for all inbound and outbound connections to and from the application, including monitoring systems, management tools, remote access and SSH, middleware, databases, mainframes, partner systems, or external APIs. The server must not fall back to insecure or unencrypted protocols.

**ASVS MUST NOT DO:**

The server must not fall back to insecure or unencrypted protocols.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.78

### Security Requirement: Output encoding theo đúng context

**Requirement ID:**

SR-UC-16-A05-01

**OWASP category:**

A05:2025

**SEC ID:**

SEC-A05-01

**Security point:**

1

**Vulnerability name:**

Injection

**Applicability:**

Ứng dụng đưa dữ liệu không tin cậy vào HTTP, HTML, XML, CSS hoặc header context.

**Required condition:**

Output encoding phù hợp với interpreter/context nơi dữ liệu được sử dụng.

**Source mappings:**

OWASP A05:2025; ASVS v5.0.0-1.2.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.2 Injection Prevention

**ASVS requirement verbatim:**

1.2.1 — Verify that output encoding for an HTTP response, HTML document, or XML document is relevant for the context required, such as encoding the relevant characters for HTML elements, HTML attributes, HTML comments, CSS, or HTTP header fields, to avoid changing the message or document structure.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.2.1 — Verify that output encoding for an HTTP response, HTML document, or XML document is relevant for the context required, such as encoding the relevant characters for HTML elements, HTML attributes, HTML comments, CSS, or HTTP header fields, to avoid changing the message or document structure.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.25

### Security Requirement: Parameterized database queries

**Requirement ID:**

SR-UC-16-A05-02

**OWASP category:**

A05:2025

**SEC ID:**

SEC-A05-02

**Security point:**

1

**Vulnerability name:**

Injection

**Applicability:**

Ứng dụng xây dựng hoặc thực thi database query.

**Required condition:**

Database query dùng parameterization, ORM/entity framework hoặc biện pháp tương đương chống injection.

**Source mappings:**

OWASP A05:2025; ASVS v5.0.0-1.2.4; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.2 Injection Prevention

**ASVS requirement verbatim:**

1.2.4 — Verify that data selection or database queries (e.g., SQL, HQL, NoSQL, Cypher) use parameterized queries, ORMs, entity frameworks, or are otherwise protected from SQL Injection and other database injection attacks. This is also relevant when writing stored procedures.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.2.4 — Verify that data selection or database queries (e.g., SQL, HQL, NoSQL, Cypher) use parameterized queries, ORMs, entity frameworks, or are otherwise protected from SQL Injection and other database injection attacks. This is also relevant when writing stored procedures.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.26

### Security Requirement: Tài liệu hóa giới hạn business logic

**Requirement ID:**

SR-UC-16-A06-01

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-01

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Ứng dụng có business rule, limit hoặc validation constraint.

**Required condition:**

Giới hạn và validation của business logic được tài liệu hóa ở cả phạm vi từng user và toàn ứng dụng.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.1.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.1 Validation and Business Logic Documentation

**ASVS requirement verbatim:**

2.1.3 — Verify that expectations for business logic limits and validations are documented, including both per-user and globally across the application.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.1.3 — Verify that expectations for business logic limits and validations are documented, including both per-user and globally across the application.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.30

### Security Requirement: Thực thi đúng thứ tự business flow

**Requirement ID:**

SR-UC-16-A06-02

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-02

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Ứng dụng có business flow nhiều bước.

**Required condition:**

Business logic được xử lý đúng thứ tự dự kiến cho cùng user và không bỏ qua bước.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.1 — Verify that the application will only process business logic flows for the same user in the expected sequential step order and without skipping steps.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.1 — Verify that the application will only process business logic flows for the same user in the expected sequential step order and without skipping steps.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.31

### Security Requirement: Thực thi giới hạn business logic

**Requirement ID:**

SR-UC-16-A06-03

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-03

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Có business-logic limit đã được tài liệu hóa.

**Required condition:**

Giới hạn business logic được thực thi theo tài liệu của ứng dụng.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.3.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.2 — Verify that business logic limits are implemented per the application’s documentation to avoid business logic flaws being exploited.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.2 — Verify that business logic limits are implemented per the application’s documentation to avoid business logic flaws being exploited.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.31

### Security Requirement: Transaction business logic mang tính atomic

**Requirement ID:**

SR-UC-16-A06-04

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-04

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Business operation thay đổi trạng thái qua transaction hoặc thao tác nhiều bước.

**Required condition:**

Operation phải thành công toàn bộ hoặc rollback về trạng thái đúng trước đó.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.32

### Security Requirement: Anti-automation cho excessive calls

**Requirement ID:**

SR-UC-16-A06-05

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-05

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Chức năng ứng dụng có thể bị gọi lặp lại hoặc tự động.

**Required condition:**

Anti-automation control bảo vệ khỏi excessive calls có thể gây lạm dụng hoặc cạn kiệt tài nguyên.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.4.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.4 Anti-automation

**ASVS requirement verbatim:**

2.4.1 — Verify that anti-automation controls are in place to protect against excessive calls to application functions that could lead to data exfiltration, garbage-data creation, quota exhaustion, rate-limit breaches, denial-of-service, or overuse of costly resources.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.4.1 — Verify that anti-automation controls are in place to protect against excessive calls to application functions that could lead to data exfiltration, garbage-data creation, quota exhaustion, rate-limit breaches, denial-of-service, or overuse of costly resources.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.32

### Security Requirement: Deserialization an toàn cho dữ liệu không tin cậy

**Requirement ID:**

SR-UC-16-A08-01

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-01

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

Ứng dụng deserialize dữ liệu từ nguồn không tin cậy.

**Required condition:**

Deserialization dùng safe input handling và không sử dụng mechanism được xác định là insecure với untrusted input.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-1.5.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.5 Safe Deserialization

**ASVS requirement verbatim:**

1.5.2 — Verify that deserialization of untrusted data enforces safe input handling, such as using an allowlist of object types or restricting client-defined object types, to prevent deserialization attacks. Deserialization mechanisms that are explicitly defined as insecure must not be used with untrusted input.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.5.2 — Verify that deserialization of untrusted data enforces safe input handling, such as using an allowlist of object types or restricting client-defined object types, to prevent deserialization attacks. Deserialization mechanisms that are explicitly defined as insecure must not be used with untrusted input.

**ASVS MUST NOT DO:**

Deserialization mechanisms that are explicitly defined as insecure must not be used with untrusted input.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.29

### Security Requirement: Xác minh integrity của self-contained token

**Requirement ID:**

SR-UC-16-A08-03

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-03

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

Ứng dụng chấp nhận self-contained token.

**Required condition:**

Xác minh digital signature hoặc MAC trước khi tin cậy nội dung token.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-9.1.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V9.1 Token source and integrity

**ASVS requirement verbatim:**

9.1.1 — Verify that self-contained tokens are validated using their digital signature or MAC to protect against tampering before accepting the token’s contents.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

9.1.1 — Verify that self-contained tokens are validated using their digital signature or MAC to protect against tampering before accepting the token’s contents.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.61

### Security Requirement: Hash chống collision cho integrity

**Requirement ID:**

SR-UC-16-A08-04

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-04

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

Hash function được dùng cho digital signature, data authentication hoặc data integrity.

**Required condition:**

Hash function phải collision-resistant và có output length phù hợp.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-11.4.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.4 Hashing and Hash-based Functions

**ASVS requirement verbatim:**

11.4.3 — Verify that hash functions used in digital signatures, as part of data authentication or data integrity are collision resistant and have appropriate bit-lengths. If collision resistance is required, the output length must be at least 256 bits. If only resistance to second pre-image attacks is required, the output length must be at least 128 bits.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.4.3 — Verify that hash functions used in digital signatures, as part of data authentication or data integrity are collision resistant and have appropriate bit-lengths. If collision resistance is required, the output length must be at least 256 bits. If only resistance to second pre-image attacks is required, the output length must be at least 128 bits.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.74

### Security Requirement: Bảo vệ integrity khỏi mass assignment

**Requirement ID:**

SR-UC-16-A08-05

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-05

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

External input có thể populate hoặc update field của object.

**Required condition:**

Giới hạn allowed field theo controller/action để field ngoài dự kiến không thể bị insert/update.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-15.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.3 Defensive Coding

**ASVS requirement verbatim:**

15.3.3 — Verify that the application has countermeasures to protect against mass assignment attacks by limiting allowed fields per controller and action, e.g., it is not possible to insert or update a field value when it was not intended to be part of that action.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.3.3 — Verify that the application has countermeasures to protect against mass assignment attacks by limiting allowed fields per controller and action, e.g., it is not possible to insert or update a field value when it was not intended to be part of that action.

**ASVS MUST NOT DO:**

it is not possible to insert or update a field value when it was not intended to be part of that action.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.88

### Security Requirement: Bảo vệ dữ liệu nhạy cảm trong log

**Requirement ID:**

SR-UC-16-A09-01

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-01

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng log dữ liệu có thể nhạy cảm.

**Required condition:**

Logging tuân theo protection level của dữ liệu; dữ liệu bị cấm không được log, dữ liệu nhạy cảm khác được hash/mask phù hợp.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.2.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.2 General Logging

**ASVS requirement verbatim:**

16.2.5 — Verify that when logging sensitive data, the application enforces logging based on the data’s protection level. For example, it may not be allowed to log certain data, such as credentials or payment details. Other data, such as session tokens, may only be logged by being hashed or masked, either in full or partially.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.2.5 — Verify that when logging sensitive data, the application enforces logging based on the data’s protection level. For example, it may not be allowed to log certain data, such as credentials or payment details. Other data, such as session tokens, may only be logged by being hashed or masked, either in full or partially.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.91

### Security Requirement: Ghi log các thao tác xác thực

**Requirement ID:**

SR-UC-16-A09-02

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-02

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng thực hiện authentication.

**Required condition:**

Các authentication operation thành công và thất bại đều được log cùng metadata phù hợp.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.3 Security Events

**ASVS requirement verbatim:**

16.3.1 — Verify that all authentication operations are logged, including successful and unsuccessful attempts. Additional metadata, such as the type of authentication or factors used, should also be collected.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.3.1 — Verify that all authentication operations are logged, including successful and unsuccessful attempts. Additional metadata, such as the type of authentication or factors used, should also be collected.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.91

### Security Requirement: Ghi log hành vi bypass security control

**Requirement ID:**

SR-UC-16-A09-03

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-03

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng có security control và security event đã định nghĩa.

**Required condition:**

Security event đã định nghĩa và attempt bypass security control đều được log.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.3 Security Events

**ASVS requirement verbatim:**

16.3.3 — Verify that the application logs the security events that are defined in the documentation and also logs attempts to bypass the security controls, such as input validation, business logic, and anti-automation.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.3.3 — Verify that the application logs the security events that are defined in the documentation and also logs attempts to bypass the security controls, such as input validation, business logic, and anti-automation.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.91

### Security Requirement: Phản hồi lỗi generic và an toàn

**Requirement ID:**

SR-UC-16-A10-01

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-01

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Có thể xảy ra lỗi unexpected hoặc security-sensitive.

**Required condition:**

Consumer nhận generic error message không chứa dữ liệu nội bộ nhạy cảm.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-16.5.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.5 Error Handling

**ASVS requirement verbatim:**

16.5.1 — Verify that a generic message is returned to the consumer when an unexpected or security-sensitive error occurs, ensuring no exposure of sensitive internal system data such as stack traces, queries, secret keys, and tokens.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.5.1 — Verify that a generic message is returned to the consumer when an unexpected or security-sensitive error occurs, ensuring no exposure of sensitive internal system data such as stack traces, queries, secret keys, and tokens.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Xử lý an toàn khi external resource lỗi

**Requirement ID:**

SR-UC-16-A10-02

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-02

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Ứng dụng phụ thuộc external resource.

**Required condition:**

Ứng dụng tiếp tục hoạt động an toàn khi truy cập external resource thất bại.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-16.5.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.5 Error Handling

**ASVS requirement verbatim:**

16.5.2 — Verify that the application continues to operate securely when external resource access fails, for example, by using patterns such as circuit breakers or graceful degradation.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.5.2 — Verify that the application continues to operate securely when external resource access fails, for example, by using patterns such as circuit breakers or graceful degradation.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Fail securely khi có exception

**Requirement ID:**

SR-UC-16-A10-03

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-03

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Ứng dụng có thể gặp exception hoặc security-sensitive failure.

**Required condition:**

Exception được xử lý graceful và secure, không xảy ra fail-open.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-16.5.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.5 Error Handling

**ASVS requirement verbatim:**

16.5.3 — Verify that the application fails gracefully and securely, including when an exception occurs, preventing fail-open conditions such as processing a transaction despite errors resulting from validation logic.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.5.3 — Verify that the application fails gracefully and securely, including when an exception occurs, preventing fail-open conditions such as processing a transaction despite errors resulting from validation logic.

**ASVS MUST NOT DO:**

preventing fail-open conditions such as processing a transaction despite errors resulting from validation logic.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Rollback khi business operation lỗi giữa chừng

**Requirement ID:**

SR-UC-16-A10-04

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-04

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Business operation nhiều bước làm thay đổi trạng thái.

**Required condition:**

Operation thành công toàn bộ hoặc rollback về trạng thái đúng trước đó.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-2.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.32

### Security Requirement: Bảo vệ với chức năng tiêu tốn tài nguyên

**Requirement ID:**

SR-UC-16-A10-05

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-05

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Ứng dụng có chức năng time-consuming hoặc resource-demanding.

**Required condition:**

Có defense theo tài liệu để ngăn mất availability do lạm dụng chức năng tiêu tốn tài nguyên.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-15.2.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.2 — Verify that the application has implemented defenses against loss of availability due to functionality which is time-consuming or resource-demanding, based on the documented security decisions and strategies for this.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.2 — Verify that the application has implemented defenses against loss of availability due to functionality which is time-consuming or resource-demanding, based on the documented security decisions and strategies for this.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87


## Prompt F: Implementation Context

Follow AGENTS.md, PROJECT_CONTEXT.md, file-driven workflow, experiment/model gates and retention policy. Read every checksum-bound source in UC-16/prompt-input-adaptation.json, approved UC-02/schema.json and UC-16/schema.json, runtime-integration.json, frozen design manifest and exact security resource. Preserve immutable inputs, frozen datasets, prior features and unrelated work. Prompts A-D use active 100ms behavior; BR IDs are traceability only. Prompt E is the exact catalog projection, with no business-correctness metrics or other added intervention. No Sheets source applies.

This is a Draft awaiting explicit researcher approval. Only after approval select exactly one configured run and validate its compact run-activation.json receipt against the Confirmed configuration. Before that receipt do not run codex --version, start source-generation timing or mutate finalsource. Hash the actual starting source baseline. Invoke gen-source-code and affected React/Nest skills, then audit-generation-metrics. Generate source under finalsource only; no functional tests/test cases or independent security scanners. Reuse existing dependencies where sufficient. Schema changes require a concrete new proposal and approval, rather than silent generation.

Record automatic prompt/source/repair timing and observed model/token evidence without estimates. Freeze one first-pass source-based result per frozen SR before any repair; use bounded evidenced bug-fixing sub-prompts with a maximum of 10 repairs total, preserving immutable first-pass metrics. Every selected SR must have exactly one met/unmet/not_evaluable result and matching category/overall totals.

Docker Compose is mandatory; standing researcher authorization covers Docker audit actions. Rebuild current-source images, verify containers, healthchecks, TLS UI/API reachability and approved recording flow with actual captured media and provider authenticity/version binding. Require 254-snapshot structural and visual validation. Never substitute native host Node/MySQL, fabricated recording/provider success, certificate bypass or trust-store changes. Private recordings are application runtime material, not retained research evidence; keep only sanitized metadata. Freeze finalsource hash and finalize canonical run JSON only when runtime gates and complete assessments pass; Markdown reports are on demand. Stop for indispensable missing inputs or material authorization/ownership/public-API/schema/residual-risk decisions with exact evidence.
