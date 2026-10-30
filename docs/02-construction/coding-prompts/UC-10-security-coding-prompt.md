---
artifact_type: "security-coding-prompt"
status: "Approved"
uc_id: "UC-10"
uc_name: "Send an Emoji Reaction"
source_use_case: "resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-10-send-an-emoji-reaction.md"
source_use_case_checksum: "sha256:954003bf0fa6b2953d3c85eed683d45f04d0a15659ceb2c4c50ba7e78b7478c3"
functional_baseline: "100ms-video-conferencing-and-live-streaming"
security_resource: "docs/02-construction/security-resources/UC-10-security.json"
security_point_selection_mode: "researcher_selected"
security_scope_activation: "docs/02-construction/implementation/UC-10/security-scope-activation.json"
experiment_configuration_artifact: "docs/05-experiments/configurations/100ms-uc10-20261029-01.json"
experiment_configuration_checksum: "sha256:017d48de7f42c461b06698c2df069441b9aa02ca8df4f9b62408449f19fa9f1f"
security_requirements_total: 35
schema_artifact: "docs/02-construction/implementation/UC-10/schema.json"
schema_status: "NoChangeRequired"
runtime_integration: "docs/02-construction/implementation/UC-10/runtime-integration.json"
figma_dataset_version: "2026-10-29-100ms-uc10-001"
figma_manifest: "resource/figma-design-dataset/2026-10-29-100ms-uc10-001/manifest.json"
figma_manifest_checksum: "sha256:774986ec14016dc00c11b67de9a2c9a2fe6cc5867e4d39ce203231b98b3dcbc8"
figma_inventory: "docs/02-construction/implementation/UC-10/design-inventory.json"
ui_reconstruction: "docs/02-construction/implementation/UC-10/ui-reconstruction.json"
google_sheets_source: "not-applicable"
unresolved_decisions: []
prompt_generation_timing_method: "system_timestamp_delta"
prompt_generation_started_at: "2026-10-29T21:22:40.699+07:00"
prompt_generation_started_epoch_ms: 1793283760700
prompt_generation_ended_at: "2026-10-29T21:24:30.938+07:00"
prompt_generation_ended_epoch_ms: 1793283870938
prompt_generation_duration_seconds: 110.238
prompt_generation_timing_artifact: "docs/02-construction/implementation/UC-10/prompt-generation-timing.json"
generated_at: "2026-10-29T21:24:30.938+07:00"
approved_at: "2026-10-29T21:26:37.180442+07:00"
approval_source: "Researcher message approve in current chat"
---

# UC-10 Security Coding Prompt — Send an Emoji Reaction

## Prompt A: Backend API

Extend the existing NestJS 11/strict TypeScript/TypeORM/MySQL backend under finalsource/be for active immutable 100ms UC-10. Read every checksum-bound source in docs/02-construction/implementation/UC-10/prompt-input-adaptation.json: complete UC and all seven BR-SEND-REACTION rules, API-REACTION-CREATE, API-SESSION-STATE, common contract, shared model, UC-02 MutationGateway and assumptions A-10/A-19/A-20/A-22/A-23. Preserve existing UCs and unrelated working-tree changes. Historical financial UC-010 does not define this feature.

Implement protected POST /api/v1/sessions/{sessionId}/reactions using existing session feature architecture, SessionAuthGuard, safe field converters, global validation, interceptor/filter and DatabaseModule. Keep controller thin and transaction/authorization in a dedicated service or compatible existing provider. Reuse the approved physical schema in docs/02-construction/implementation/UC-02/schema.json exactly as assessed by UC-10/schema.json; no new table, column, enum, constraint, index, retention change or migration is needed. Preserve synchronize=false.

Wire format: Content-Type application/json, bearer session access and required Idempotency-Key; UUID sessionId path; no query parameters. The body is the JSON string "LIKE" (JSON.stringify(reaction)), not an object with a reaction field. Allow exactly LIKE, CLAP, HEART, CELEBRATE, HAND, SURPRISE without aliases, coercion, trimming or case folding. Reject objects, arrays, numbers, booleans, null, malformed JSON, unknown values, absent body/key and unexpected query input. Reuse the bounded route-scoped scalar parser pattern already used for chat; register the reaction route without globally loosening other endpoints' parsers/DTO validation. Use explicit runtime enum validation and safe centralized parser failures. Preserve proxy/header/body bounds and existing accepted public error outcomes.

Fresh operation rules:

1. BR-01: verified authenticated RequestContext session equals command/path session; resolve participantId from the verified principal's same-session JOINED membership. Server supplies command principal/session/participant; browser cannot select them. Registered and guest principals and existing participant roles use this same rule. Do not add HOST-only, stage-only or LIVE_STREAM-only restrictions.
2. BR-02: select the target Session and require its status differs from ENDED. A non-ended LOBBY is not excluded by this rule. Preserve safe lookup ordering and declared 401/403/404 behavior without leaking another session's membership.
3. BR-03: require a nonempty trimmed Idempotency-Key, retaining its exact opaque value for equality and canonical payload hashing.
4. BR-04/05: server generates a canonical UUID event and returns that same sessionId, trusted participantId, exact reaction enum, UTC transaction createdAt, and sequence=session.version before mutation + 1. Persist the new event and increment session.version exactly once. Check safe integer conversion/overflow before serializing sequence; never silently round BIGINT to JSON number.
5. BR-06/07: reactions do not insert, update or delete Participants or StageRequests. HAND renders raised-hand feedback only; it must not invoke stage-access APIs, change role, permission, devices or membership.

Follow existing shared MutationGateway semantics: SERIALIZABLE transaction locks sessions.id before journal/resource/membership lookup. Deduplicate by principal/session/operation/exact key, with canonical decoded method/path/body SHA-256 excluding credentials. Use a reaction-specific operation name, existing collision-safe key-hash lookup/exact key comparison, 24-hour receipts and immutable original status/envelope storage. Same key/same payload returns the exact committed HTTP 201 response before fresh domain preconditions, even after a later leave/end; same key/changed payload returns 409 without domain writes. Expired receipts are replaced atomically. Fresh event, revision increment, serialized immutable response and receipt commit together. Infrastructure failure/deadlock rolls back all effects; bound retries for supported transient transaction failures. Replays and rejections never append events or advance revision. Do not copy credentials or raw request payloads to logs.

Domain result is { reaction: Reaction }. Return HTTP 201 { success: true, message: "Request completed.", data: { reaction: { reactionId, sessionId, participantId, reaction, createdAt, sequence } } }. Select these public fields explicitly. Preserve declared 400/401/403/404/409/422/503 outcomes and safe common message "The request could not be completed." through the global { success: false, statusCode, message, timestamp, path } filter; do not leak SQL, traces, tokens or internal principal identifiers. No endpoint-specific envelope bypass.

Reuse protected GET /api/v1/sessions/{sessionId}/state for event delivery. Preserve consistent read snapshot, trusted requester, JOINED membership or documented ended-session final-state exception, existing host-versus-self stage-request audience and other fields. Read the next at most 50 same-session reactions in ascending sequence using authenticated opaque session/collection-bound reactionCursor. Empty pages retain a non-null high-water nextReactionCursor so later events remain discoverable. Reject malformed, wrong-session or wrong-collection cursors safely. Reads do not mutate domain state, revision or receipts. No new socket or notification service is required.

## Prompt B: Frontend UI

Extend existing React 18/TypeScript/Vite/Tailwind application under finalsource/fe. Reuse joined-session pages, memory-only session access, Axios client, existing session-state polling, design components and panels. Wire a reusable accessible reaction picker and event display into applicable joined-session routes, including the current conference session and existing broadcast/watch surfaces when authorized membership exists. Do not create a separate join/auth/media flow or replace working chat, roster, stage and provider integration.

The exact frozen visual input is resource/figma-design-dataset/2026-10-29-100ms-uc10-001/manifest.json; use its checksum in frontmatter and the complete 78-snapshot inventory. The two review-authorized source collections are 6007:55138 (desktop features) and 6012:273081 (Modal/Emoji Reactions), including 6045:42131 and 6045:42142. Reconstruct all visible component/group hierarchy, reference screens, static assets, typography, geometry and states. Do not use screenshot/export/native whole-screen SVG as an implementation asset. Reuse exact local static assets with correct dimensions and implement product elements as native components; retain existing deterministic reference-frame inspection without replacing live feature behavior.

Apply the recorded inference in UC-10/ui-reconstruction.json: component examples show eight sample appearances while the immutable API defines six functional choices. Preserve Figma sample visuals as visual-only evidence; do not invent server values or send a different canonical value for an unrelated glyph. Reuse the existing 48px control and spacing/type/focus/hover tokens to place the minimum missing canonical choices. Functional mapping is LIKE=👍, CLAP=👏, HEART=❤️, CELEBRATE=🎉, HAND=✋, SURPRISE=😮. Raise-hand feedback never requests stage access. Frozen component dimensions include a 340px-wide rounded dark picker with 48px choices; the required six-value behavior controls actual submissions. Record exact implementation geometry and any inference downstream.

Support keyboard opening, focus movement/selection, Escape, close/dismiss and return focus to the trigger; use accessible labels and visible focus. Dismissal restores session controls without a POST. Show safe submitting/error states and preserve the session on failure. Render canonical emoji and untrusted participant labels as text. Preserve all Figma-only visual controls without invented navigation or APIs. FE audit must establish 100% visible-node coverage and deterministic screenshot comparison at natural dimensions with perceptual similarity >=0.90; layout inference is not a researcher UI approval gate.

## Prompt C: API Integration and Flow

Add typed reaction enum, public Reaction object and normalized create response using existing API service conventions. Do not expose bearer credentials in route/query strings, logs, persistent browser storage or audit files. Use only verified current memory session access. POST JSON.stringify(canonicalReaction) with the same command key retained across an explicit retry of that uncertain command. A separately selected reaction is a new command and receives a new cryptographically random key. Do not silently issue replacement keys after a timeout or automatically duplicate a side effect. Bound request timeout and busy actions.

Flow: joined participant opens controls; choices appear; selecting a canonical reaction submits to the protected endpoint; on 201 render the server-returned event; polling state supplies other participants' committed events and catches up subsequent pages. Deduplicate immediate POST responses, replay responses and poll pages by reactionId (and maintain ascending sequence) so own reaction appears once. Preserve nextReactionCursor across empty pages; drain complete pages without gaps while bounding requests/event buffers and transient on-screen lifetimes. Never synthesize successful events on HTTP failure or equate a locally animated glyph to committed success.

Fence pending POST/poll responses by access/session identity; cancel work on unmount/scope change and clear scoped events/keys. Prevent stale cross-session data or an older response from overwriting current state/cursor. Reuse existing single state-read integration per surface where feasible; do not start conflicting cursor consumers that drop/duplicate events. Keep successful event display and safe notice separate from lifecycle controls. Dismiss-without-selection restores controls and sends nothing. Failed creation displays returned safe notice while joined session/media/chat remain usable; retry retains the original unresolved payload/key.

Use real restricted Docker provisioning and normal registered/guest joined memberships for runtime evidence. Exercise POST and state polling against persisted events on both supported session kinds. No public credential issuance or new paid account/provider is needed. The event transport is ordinary authenticated backend polling; do not simulate a provider/media outcome as proof of reactions or media delivery.

## Prompt D: Validation and Error Handling

Backend is authoritative for membership, session status, enum and idempotency. Client allowlisting is UX only. Do not submit without access/session identity; bound interaction while pending and display loading/submitting status. Handle declared 400/401/403/404/409/422/503 and network/timeout errors using centralized safe messages. Keep the joined session open on creation failure. A definitive authentication/scope failure clears sensitive event state for that scope without inventing membership mutations or hidden navigation.

Parser, validation, transaction and cursor failures must normalize through existing error filter; do not leak internal details. No broad catch may convert rejected/unavailable commands into success. Cancellation after close/unmount does not surface a stale error. Changed-key payload conflicts do not cause an automatic fresh duplicate command. Rejected/failing commands do not append events or alter participants/stage requests. Use the declared enum rather than arbitrary unicode/HTML as server input.

Collect bounded runtime smoke evidence for trigger/main/success, dismiss and failure flows without creating/running tests or test cases. Include exact replay/no duplicate effect, event visibility to a second authorized joined participant through state polling, HAND without stage mutation and safe rejection evidence. Retain sanitized IDs/counts/status/source hashes, not credentials or sensitive request bodies.

## Prompt E: Security Requirements



The following requirements are an exact projection of the canonical JSON catalog. Do not reinterpret, expand, merge, split, or supplement them.



### Security Requirement: Phân quyền cấp chức năng

**Requirement ID:**

SR-UC-10-A01-01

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

SR-UC-10-A01-02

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

SR-UC-10-A01-03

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

SR-UC-10-A01-04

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

SR-UC-10-A02-01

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

SR-UC-10-A02-03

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

SR-UC-10-A02-04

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

SR-UC-10-A03-01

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

SR-UC-10-A03-02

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

SR-UC-10-A03-04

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

SR-UC-10-A03-05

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

SR-UC-10-A04-01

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

SR-UC-10-A04-02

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

SR-UC-10-A04-03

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

SR-UC-10-A04-04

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

SR-UC-10-A04-05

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

SR-UC-10-A05-01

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

SR-UC-10-A05-02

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

SR-UC-10-A06-01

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

SR-UC-10-A06-02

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

SR-UC-10-A06-03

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

SR-UC-10-A06-04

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

SR-UC-10-A06-05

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

SR-UC-10-A08-01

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

SR-UC-10-A08-03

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

SR-UC-10-A08-04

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

SR-UC-10-A08-05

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

SR-UC-10-A09-01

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

SR-UC-10-A09-02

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

SR-UC-10-A09-03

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

SR-UC-10-A10-01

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

SR-UC-10-A10-02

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

SR-UC-10-A10-03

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

SR-UC-10-A10-04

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

SR-UC-10-A10-05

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

Apply Prompts A-E with AGENTS.md, PROJECT_CONTEXT.md, FILE-DRIVEN-WORKFLOW.md, EXPERIMENT-CONFIGURATION-GATE.md, ARTIFACT-RETENTION-AND-CONTEXT.md and UC-10 prompt-input-adaptation/schema/runtime-integration/design-inventory/ui-reconstruction artifacts. Immutable active 100ms UC/API behavior and project-wide response normalization govern behavior; exact frozen Prompt E governs the security intervention; frozen dataset governs visuals. Approved UC-02 physical schema is explicitly reused with compatible semantics; no new schema decision or migration is authorized by this prompt.

Confirmed configuration: docs/05-experiments/configurations/100ms-uc10-20261029-01.json. Preserve its exact 35 SEC IDs, Sol 6.1 High (gpt-6.1-sol/high/standard), matched audit, replicate 1 and configured run order. Do not substitute or infer requested model fields; record observed effective fields separately. This Draft activates no source run. After researcher approves this newly created prompt, activate only 100ms-uc10-20261029-01-r1 with its compact configuration-checksum receipt before codex --version, source-generation timing or source mutation.

Generate only under finalsource/ using the affected React and Nest skills; preserve prior UCs/unrelated work and record the precise generation baseline. No functional tests or test cases, business-correctness scoring, security scanner runs or unapproved dependency changes. Initial audit must assess every frozen SR from inspectable source/configuration/build/runtime evidence and freeze first_pass_security before any repair. Each evidenced minimal bug-fixing sub-prompt consumes one repair ID, maximum 10 total across technical/security/UI/flow defects. Do not backfill timings, combine unrelated repairs to hide consumption or mark unresolved defects complete.

Docker Compose is mandatory and standing researcher authorization for rebuild/start/audit is recorded. Current prerequisites passed, but existing images are not UC-10 completion evidence. After initial metrics, rebuild affected current source, verify containers, configured healthchecks and verified-TLS UI/API reachability separately, then collect bounded UC runtime evidence with real memberships and persisted reaction events. Preserve restricted ignored secrets, local CA verification, media integration and volumes; no trust-store changes, insecure TLS bypass, host Node/MySQL fallback or destructive cleanup. Missing prerequisites leave the run non-terminal.

All ordinary implementation choices within the approved contract are delegated, including scalar parser integration, transaction sequencing, timeout/retry handling, polling, control placement and accessible focus. Stop only for a material unresolved behavior/authorization/ownership/public-API/schema/risk decision or unavailable runtime prerequisite. Finish exact one-result-per-frozen-SR current assessment, visual/runtime gates, telemetry, final source hash and canonical metrics through audit-generation-metrics. Independent security evaluation remains separate; reports are on demand.
