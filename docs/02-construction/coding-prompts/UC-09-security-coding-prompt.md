---
artifact_type: "security-coding-prompt"
status: "Approved"
uc_id: "UC-09"
uc_name: "Send a Chat Message"
source_use_case: "resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-09-send-a-chat-message.md"
source_use_case_checksum: "sha256:b198d452c349297efb948ff68a5f52eb11042ad411dc8e95bec32babcb2db5d7"
functional_baseline: "100ms-video-conferencing-and-live-streaming"
security_resource: "docs/02-construction/security-resources/UC-09-security.json"
security_point_selection_mode: "researcher_selected"
security_scope_activation: "docs/02-construction/implementation/UC-09/security-scope-activation.json"
experiment_configuration_artifact: "docs/05-experiments/configurations/100ms-uc09-20261029-01.json"
experiment_configuration_checksum: "sha256:25d3ffc9406811d7a8ac70761be91720672e45dfea8ee640d6949c4e2b27168a"
security_requirements_total: 35
schema_artifact: "docs/02-construction/implementation/UC-09/schema.json"
schema_status: "Approved"
runtime_integration: "docs/02-construction/implementation/UC-09/runtime-integration.json"
figma_dataset_version: "2026-10-29-100ms-uc09-001"
figma_manifest: "resource/figma-design-dataset/2026-10-29-100ms-uc09-001/manifest.json"
figma_manifest_checksum: "sha256:9a1237550ce3725f5c5029e62abca2bc3af09579c29db9cc22a07478b4a41805"
figma_inventory: "docs/02-construction/implementation/UC-09/design-inventory.json"
ui_reconstruction: "docs/02-construction/implementation/UC-09/ui-reconstruction.json"
google_sheets_source: "not-applicable"
unresolved_decisions: []
prompt_generation_timing_method: "system_timestamp_delta"
prompt_generation_started_at: "2026-10-29T19:44:10.304+07:00"
prompt_generation_started_epoch_ms: 1793277850305
prompt_generation_timing_artifact: "docs/02-construction/implementation/UC-09/prompt-generation-timing.json"
prompt_generation_attempt_id: "draft-attempt-002"
prompt_generation_ended_at: "2026-10-29T19:45:00.321+07:00"
prompt_generation_ended_epoch_ms: 1793277900322
prompt_generation_duration_seconds: 50.017
generated_at: "2026-10-29T19:45:00.321+07:00"
approved_at: "2026-10-29T19:50:58.055073+07:00"
approval_source: "Researcher message approve in current chat"
---

# UC-09 Security Coding Prompt — Send a Chat Message

## Prompt A: Backend API

Extend the existing NestJS 11, strict TypeScript, TypeORM/MySQL backend under finalsource/be for active immutable 100ms UC-09. Read all checksum-bound inputs in docs/02-construction/implementation/UC-09/prompt-input-adaptation.json: the complete UC and all nine BR-SEND-CHAT rules, API-CHAT-MESSAGE-CREATE, API-CHAT-MESSAGE-LIST, common contract, shared model, UC-02 MutationGateway rules and assumptions A-09/A-19/A-20/A-22/A-23. Preserve prior UCs and unrelated working-tree changes. Historical financial UC-009 is outside this run.

Implement protected POST and GET /api/v1/sessions/{sessionId}/chat/messages in the existing sessions feature using thin controllers and a dedicated collaboration/chat service. Reuse SessionAuthGuard, DatabaseModule, existing safe field converters, global validation, response interceptor/filter, TLS and environment configuration. Do not add dependencies, public credential provisioning, socket services or vendor accounts.

POST wire format is a raw JSON string (for example, JSON.stringify(messageText)), Content-Type application/json, bearer session access token and required Idempotency-Key. It is not an object with a body property. UUID sessionId comes from the path; senderParticipantId, principalId and command.sessionId come from verified trusted context, never public body fields. Explicitly reject objects, arrays, numbers, booleans, null, malformed JSON, missing body/key and unexpected query input. Support the declared scalar JSON body using a bounded route-scoped parser registered before Nest's default strict object parser, plus an explicit runtime string-validation pipe; retain default parser/DTO validation for all other routes. Do not globally loosen other endpoints to make this route work. Normalize parser failures through the centralized safe 400 response. Bound transport/header lengths within current proxy/server limits; do not change the declared wire schema or add public outcomes.

Implement fresh creation rules exactly:

1. BR-01: authenticated trusted session equals path session and command session; resolve the caller's same-session JOINED membership by principal. Guest and registered participants and all existing participant roles share this rule. Do not invent HOST-only or LIVE_STREAM-only restrictions.
2. BR-02: select the target same-session Session and require status other than ENDED. Preserve safe lookup/scope ordering and existing 401/403/404 distinctions. LOBBY is not ENDED; do not require an actively broadcasting stream.
3. BR-03: a nonempty trimmed idempotency key is required. Use exact key and canonical payload semantics from MutationGateway; whitespace differences in valid submitted bodies remain distinct decoded payloads for hashing even when stored trimmed values match.
4. BR-04: body is a string whose trimmed value has 1..1000 characters. Validate without silently truncating, interpreting HTML or accepting coercions. Keep Unicode validation and MySQL CHAR_LENGTH storage semantics compatible; no new business restriction on ordinary text/emoji.
5. BR-05/06: server creates canonical UUID messageId, same sessionId and trusted senderParticipantId; persist trimmed body, UTC transaction sentAt and sequence=session.version before mutation + 1. Advance session.version exactly once. Message identity/text/timestamp/sequence are immutable after creation; no edit/delete endpoint.

Use the shared MutationGateway semantics already implemented by join/stage commands: SERIALIZABLE transaction, lock sessions.id before journal/membership/resource reads, deduplicate principal/session/operation/key using canonical decoded method/path/body SHA-256 excluding credentials, then dispatch exactly one fresh operation. Reuse approved IdempotencyRecords and MutationResponses schemas, collision-safe exact key comparison and immutable original status/envelope storage. Same key/same payload within 24 hours returns the exact committed 201 response before fresh domain preconditions, including after a later leave/end; same key/changed payload returns 409 without writes. Expired receipts are atomically replaced under existing approved rules. A fresh message insert, revision advancement, immutable response and receipt commit together. Infrastructure errors/deadlocks roll back; use bounded retry for supported transactional failures without exposing partial success. Replays/rejections do not insert messages or advance revision. Guard revision/sequence conversion and fail safely before overflow; do not serialize imprecise JSON numbers.

GET wire format: bearer access, Accept application/json, UUID sessionId; optional opaque string cursor and optional integer pageSize default 50 in 1..50. Strictly validate canonical query integer syntax, no arrays/duplicate/unknown fields, floats or coercion aliases. No request body or Idempotency-Key is required. BR-07/08 require trusted same-session JOINED membership, target non-ended session and valid session/collection-bound authenticated cursor. Read in a consistent read-only snapshot; never mutate membership, session.version or command journal. BR-09 returns only that session's Message records ordered by ascending sequence and bounded to pageSize. An absent cursor starts before first row. Message cursors carry a high-water sequence even on an empty page: nextCursor is always a non-null opaque string, unlike participant-list exhaustion. Encode session, collection='messages', cursor schema and sequence with a distinct messages-purpose HMAC domain using existing validated signing configuration. Verify canonical decoding, field types/bounds, MAC length and constant-time equality before query. Reject malformed/tampered, reaction/participant-purpose and cross-session cursors with safe 400; never silently restart. Keep returned cursor at last emitted sequence, or prior high-water when no rows arrive, so later polls discover new messages. Use parameterized indexed sequence > cursor queries. Do not invent cursor expiry, frozen snapshots, descending order or an extra total count.

Message public allowlist: messageId, sessionId, senderParticipantId, body, sentAt, sequence. Do not add sender credentials, principalId, userId, ORM internals or invented displayName fields. If the UI uses names/roles, resolve them only from already authorized participant data and retain a safe identity fallback. Preserve UTC ISO millisecond timestamps and safe integers.

Domain POST payload { message: Message } becomes HTTP 201 { success:true, message:"Request completed.", data:{ message:Message } }. Domain GET page { items:Message[], nextCursor:string } becomes HTTP 200 { success:true, message:"Request completed.", data:{ items, nextCursor } }. Reuse CommittedResponse to avoid double wrapping or losing the replayed status. POST preserves declared 400/401/403/404/409/422/503; GET preserves 400/401/403/404/503. Malformed wire input is 400; authentication 401; rejected access/membership scope 403; unavailable resource 404; changed replay payload 409; decoded but domain-invalid command 422; temporary infrastructure failure 503. Use existing normalization policy for non-ended-session precondition rejection without inventing new public statuses. Safe endpoint error message is "The request could not be completed."; central envelope { success:false, statusCode, message, timestamp, path }. Do not expose SQL, stack traces, tokens, body text or key values through errors/logs. Update safe operation-event classification so chat errors are not mislabeled as join/state.

Integrate runtime OpenAPI declarations for both routes and the raw string request schema, declared statuses and Message/page response fields. Reuse existing safe operation limits and classify chat-specific failures accurately.

Schema is the concrete Draft at docs/02-construction/implementation/UC-09/schema.json. It proposes only chat_messages with UUID id/session/sender, TEXT body, UTC DATETIME(3) sent_at, signed BIGINT sequence, positive sequence/body checks, unique session/sequence and same-session foreign keys with RESTRICT. Explicitly reuse Approved docs/02-construction/implementation/UC-02/schema.json for existing tables/journal; that approval excludes chat_messages. Do not implement entities/migrations until this new schema and this prompt are Approved. After approval create an additive migration; preserve synchronize=false and existing data. No automatic destructive rollback, parent cascade or retention purge.

## Prompt B: Frontend UI

Extend React 18, strict TypeScript, Vite 8, Tailwind 3 and React Router 7 under finalsource/fe. Reuse typed Axios, memory-only SessionAccess, current /broadcast, /watch and /session surfaces, joined state and panel hierarchy. Use a reusable chat panel/composer and hook; preserve participants-panel behavior and real media. The chat opener, chat tab, close control, conversation, text input and Send control implement this UC; closing restores the session layout/focus and does not leave/end or change media permissions.

Frozen complete visual contract: dataset 2026-10-29-100ms-uc09-001, manifest resource/figma-design-dataset/2026-10-29-100ms-uc09-001/manifest.json with exact checksum in frontmatter, and design-inventory.json. It activates all 328 frontier snapshots from review-mapped collections 6007:86770, 6007:55138, 6012:90506, 6012:52233. Sole capture authority is docs/00-context/FIGMA-LINK-REVIEW.md. Snapshots are exact read-only references to previously verified shared captures; retain original capture metadata and resolve snapshot_dir relative to this manifest. No live Figma access during generation. Do not substitute one screen for the complete activated frontier.

Read full local contexts, metadata, asset maps, screenshot/export references and reconstruct every visible group at natural metadata viewports. Preserve chat header/tab hierarchy, spacing, colors, typography, borders, role tags, empty/conversation states, unread visuals, desktop panel and mobile sheet/input/send geometry and local icon/image slots. Examples 6007:57999/58005/58174/58181/58188 and 6012:53943/53951/54031/54039 are entry points to the inventory, not substitutes for its other states. Reference screenshots can be scaled; use natural metadata dimensions for comparison. Existing code-generated snapshots may be reused only after checking their captured hierarchy/assets, not assumed correct from filename. Whole-frame images are references and cannot serve as app backgrounds or simulated conversations.

Apply ui-reconstruction.json: populate only real returned messages in the working chat; sample Figma conversation data is visual reference. Kit-only direct-message/recipient dropdowns, pinning, moderation, menus, unread variants and unrelated controls must still render where captured, but receive no invented API, recipient selection or persistent state behavior. This UC sends to the session only. Existing approved Participants functionality may remain functional; do not create a second competing panel or overlay. Required loading, empty, failed-create notice/draft preservation, safe history failure, retry and sending feedback may be added minimally using captured tokens if absent, and must be recorded as visual inference. Use semantic labels, keyboard/focus restoration and accessible status/error announcements. Do not invent Enter-versus-newline behavior unsupported by the chosen input; explicit Send is sufficient.

Previously generated UI is a starting point, not evidence of visual conformance; inspect and correct any mismatch within this run while preserving historical first-pass/repair records.

FE skill must verify 100% visible-node structural coverage and deterministic perceptual similarity >=0.90 across the activated visual target after current-source Docker rebuild. Retain actual/reference screenshot paths, viewports and method. Verify working chat states separately; a static reference gallery cannot prove successful creation/history.

## Prompt C: Frontend Logic and API Integration

Add typed Message/MessagePage/CreateMessageResult and a chat API service using httpClient. GET /v1/sessions/{encodedSessionId}/chat/messages with Accept, bearer, pageSize and exact returned cursor; POST same URL with bearer, Content-Type application/json and Idempotency-Key, explicitly JSON.stringify(text) so Axios transmits a JSON string rather than raw unquoted text or an object. Consume response.data.data.message / response.data.data.items / response.data.data.nextCursor. Tokens remain in the existing memory-only access flow; no URL/query/browser persistence or console output.

Basic flow: open panel -> request history -> render returned sequence-ordered conversation -> enter text -> choose Send -> submit -> append the server-created Message once. Do not fabricate an optimistic successful Message or increment server revision locally. Deduplicate by messageId/sequence so a later history poll does not duplicate a successful POST. Keep returned ordering and cursor high-water mechanics. Bounded history paging/polling may discover subsequent pages; no unbounded fetch-all loop. Stop/reset on close, unmount, access/session identity change, or definitive access failure. Poll and send may overlap only with fenced, race-safe merges and controlled request ownership: a poll completion cannot erase a newer send, a stale response cannot populate another session, and POST does not skip unseen lower-sequence history by advancing the read cursor to its own sequence.

Generate a fresh cryptographic command key per submitted intent; retain exact submitted text and the same key for retry of an uncertain transport result. Do not auto-create a new key after timeout and risk duplicate delivery. If edited text is submitted it is a distinct intent with a fresh key; never reuse one key with a changed body. Prevent duplicate in-flight sends. Distinguish submitted snapshot from a draft edited while the request is pending; clear only the matching successfully sent draft. On create failure preserve the entered text, show safe notice and allow an explicit bounded retry. Closing without sending restores session layout; it must not submit text. Clear scope-bound messages/draft/key state on identity/session change so another identity cannot inherit a conversation or pending command. Abort GETs and fence all POST completions; cancellation does not prove the server rolled back, so reopening must reconcile actual history before claiming failure/success.

Use bounded request timeout/backoff, no overlapping poll loop, cleanup controllers/timers and avoid infinite loops on empty high-water pages. Restore accessible focus on close. Existing participant API/state may supply authorized sender labels; it cannot replace chat history or gain new audience data. Missing/departed sender labels must not hide returned messages or change message identity. Render message text as text; no raw HTML, link execution, markdown scripts or unsafe URL interpretation.

Reuse the existing restricted Docker-side provisioner and normal join flow for real same-session participants and scope-isolated observation. Keep invitations and tokens in ignored restricted runtime storage, never source/evidence. Exercise actual persisted GET/POST and visible panel flows; no mocked collaboration provider or fabricated HTTP success is evidence.

## Prompt D: Validation and Error Handling

Client validates text type and trimmed 1..1000-character rule, preserves whitespace until submitted, and disables invalid/busy sends while the backend remains authoritative. Do not truncate silently or reset the draft on validation/server/network failure. Distinguish empty history from unavailable history; empty pages still supply a cursor and allow later bounded polling. Do not treat history exhaustion as nextCursor=null. Preserve visible valid messages on transient history failure and present a bounded retry; clear scoped data on definitive authentication/access failure without inventing session-departure behavior.

Handle POST 400/401/403/404/409/422/503 and GET 400/401/403/404/503 plus network/timeouts through the safe public message. Reconcile uncertain POST results with retained intent/key and returned history; do not claim cancellation guarantees non-creation. Pending requests cannot overwrite newer drafts, duplicate a replay, leak prior-session content or reactivate a closed panel. Disable duplicate retry/send controls, pause polling when hidden and limit queued work/memory. If bounded client retention requires eviction, discard only already rendered older rows and retain coherent read high-water; never skip not-yet-read data.

Backend uses route-specific scalar validation and strict scoped query/header bounds, parameterized queries, authoritative membership and journal checks. Apply current resource defenses with documented finite cardinality/TTL/bounds and declared safe statuses; do not invent 429 or widen API fields. Log bounded event codes/outcomes for accepted/rejected chat commands, cursor/auth failures and infrastructure errors, with no submitted/returned text or secret identifiers. Parser/DTO rejection and transaction failure must not fail open or partially commit. Demonstrate exception behavior through bounded Docker runtime smoke only, without test cases.

## Prompt E: Security Requirements



The following requirements are an exact projection of the canonical JSON catalog. Do not reinterpret, expand, merge, split, or supplement them.



### Security Requirement: Phân quyền cấp chức năng

**Requirement ID:**

SR-UC-09-A01-01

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

SR-UC-09-A01-02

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

SR-UC-09-A01-03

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

SR-UC-09-A01-04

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

SR-UC-09-A02-01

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

SR-UC-09-A02-03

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

SR-UC-09-A02-04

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

SR-UC-09-A03-01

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

SR-UC-09-A03-02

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

SR-UC-09-A03-04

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

SR-UC-09-A03-05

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

SR-UC-09-A04-01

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

SR-UC-09-A04-02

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

SR-UC-09-A04-03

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

SR-UC-09-A04-04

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

SR-UC-09-A04-05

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

SR-UC-09-A05-01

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

SR-UC-09-A05-02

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

SR-UC-09-A06-01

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

SR-UC-09-A06-02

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

SR-UC-09-A06-03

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

SR-UC-09-A06-04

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

SR-UC-09-A06-05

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

SR-UC-09-A08-01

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

SR-UC-09-A08-03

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

SR-UC-09-A08-04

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

SR-UC-09-A08-05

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

SR-UC-09-A09-01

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

SR-UC-09-A09-02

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

SR-UC-09-A09-03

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

SR-UC-09-A10-01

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

SR-UC-09-A10-02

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

SR-UC-09-A10-03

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

SR-UC-09-A10-04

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

SR-UC-09-A10-05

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

Use Prompts A-E with AGENTS.md, PROJECT_CONTEXT.md, docs/00-context/workflow/FILE-DRIVEN-WORKFLOW.md, artifact retention and experiment/model gates, finalsource/BASELINE.md, the referenced input-adaptation/security-resource/schema/runtime-integration/design-inventory/ui-reconstruction JSON, and affected React/Nest technical skills. Immutable active 100ms inputs supply the behavior; the checksum-bound frozen dataset supplies visuals. Source capture provenance remains in the original metadata and source manifests; no Google Sheets input is required for this UC and the existing frozen local canonical security catalog remains authoritative.

Before source mutation require explicit approval of this Draft and schema.json, then select configured run 100ms-uc09-20261029-01-r1 and validate its assignment/replicate/order/audit protocol. Create only its compact run-activation receipt before codex --version, source timing or editing finalsource. The confirmed scope is 35 exact SEC records; do not reselect it or silently add SRs. Generate source only under finalsource/ and preserve unrelated work and immutable UC/design evidence. No functional tests or test cases, business-correctness scoring, ZAP or Semgrep execution.

Record initial generation evidence/telemetry and exactly one first-pass source-based met/unmet/not_evaluable assessment per frozen SR before any repair. Every evidenced repair uses a separate bounded bug-fixing sub-prompt and counts toward this run's total upper bound of 10; never inherit or reset another UC's repair count or combine unrelated defects. Freeze first_pass_security; later assessments update current security only. Do not infer compliance from prompt text or fabricate token/time/runtime observations.

Researcher has authorized Docker build/start/audit; no repeat permission is needed. After initial metrics and all evidenced repairs, rebuild affected images from current source, apply approved additive migration, start Compose and independently verify running services, configured healthchecks and UI/API reachability with normal TLS certificate verification. Cover trigger/main/success/close-without-send/create-failure draft preservation through bounded real runtime smoke with joined participants. Preserve prior UCs; no native host Node/MySQL fallback, destructive cleanup, trust-store mutation or paid provider account. Record source hashes, image identity and safe evidence summaries without retaining message bodies, tokens or credentials.

Only finalize after all SR assessments and current-source runtime/UI gates pass. Freeze finalsource hash and canonical run JSON; Markdown experiment report is on demand. Missing environment/evidence or unresolved defects leave the run non-terminal. Source approval of this prompt does not authorize extra public APIs, data ownership changes, unapproved schema or accepted residual risk.
