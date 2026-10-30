---
artifact_type: "security-coding-prompt"
status: "Approved"
uc_id: "UC-12"
uc_name: "Configure Audio and Video Devices"
source_use_case: "resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-12-configure-audio-and-video-devices.md"
source_use_case_checksum: "sha256:de055ef86f1ec05212f4f4b6f52de03b28626226c61e1de772e972b325cea549"
functional_baseline: "100ms-video-conferencing-and-live-streaming"
prompt_input_adaptation: "docs/02-construction/implementation/UC-12/prompt-input-adaptation.json"
security_resource: "docs/02-construction/security-resources/UC-12-security.json"
security_point_selection_mode: "researcher_selected"
security_scope_activation: "docs/02-construction/implementation/UC-12/security-scope-activation.json"
experiment_configuration_artifact: "docs/05-experiments/configurations/100ms-uc12-20261030-01.json"
experiment_configuration_checksum: "sha256:549253318ea0704fe188eaba74d90c092d5233abc2d7c41049b83a887795cea7"
security_requirements_total: 35
schema_artifact: "docs/02-construction/implementation/UC-12/schema.json"
schema_status: "NoChangeRequired"
runtime_integration: "docs/02-construction/implementation/UC-12/runtime-integration.json"
figma_dataset_version: "2026-10-30-100ms-uc12-001"
figma_manifest: "resource/figma-design-dataset/2026-10-30-100ms-uc12-001/manifest.json"
figma_manifest_checksum: "sha256:7c16d7ff3c0dc0e26640f59e42301c9890a29ee9250d3d86207eac632779a3b2"
figma_inventory: "docs/02-construction/implementation/UC-12/design-inventory.json"
ui_reconstruction: "docs/02-construction/implementation/UC-12/ui-reconstruction.json"
google_sheets_source: "not-applicable"
unresolved_decisions: []
prompt_generation_timing_method: "system_timestamp_delta"
prompt_generation_started_at: "2026-10-30T03:26:29.797+07:00"
prompt_generation_started_epoch_ms: 1793305589798
prompt_generation_timing_artifact: "docs/02-construction/implementation/UC-12/prompt-generation-timing.json"
prompt_generation_ended_at: "2026-10-30T03:28:23.433+07:00"
prompt_generation_ended_epoch_ms: 1793305703433
prompt_generation_duration_seconds: 113.635
generated_at: "2026-10-30T03:28:23.433+07:00"
approved_at: "2026-10-30T03:32:23.837786+07:00"
approval_provenance: {"source": "Researcher chat message", "instruction": "approve", "scope": "UC-12 Draft prompt approval and continuation to configured source generation"}
---

# UC-12 Security Coding Prompt — Configure Audio and Video Devices

## Prompt A: Backend API

Extend the existing NestJS 11/strict TypeScript/TypeORM/MySQL source under finalsource/be for immutable 100ms UC-12. Read the checksum-bound complete inputs in UC-12/prompt-input-adaptation.json: UC-12 BR-CONFIGURE-DEVICES-01 through 13; API-PREFERENCES-UPDATE, API-SESSION-JOIN, API-SESSION-STATE and the common contract; shared domain model; UC-02 MutationGateway; A-12/A-19/A-20; and the field-presence-guarded PreferenceService.update constraints in UC-13, UC-14 and UC-15 BR-PIN-SPOTLIGHT-01 through 03. Historical financial UC-012 is unrelated. Preserve existing features and all immutable research inputs.

Implement PATCH /api/v1/sessions/{sessionId}/participants/{participantId}/preferences using the existing SessionAuthGuard, trusted principal/session membership, thin controller/service architecture, DatabaseModule, safe field selection, global validation, success interceptor and centralized safe error filter. Both registered and guest session bearer forms follow the common contract. Required headers: Authorization Bearer, Content-Type application/json, and a nonempty trimmed Idempotency-Key with exact opaque bytes preserved for identity. Path IDs are canonical UUIDs; there are no query parameters. Reject unknown body fields and mismatched wire types without coercion or mass assignment.

The frozen wire schema is one PreferencePatch object with optional microphoneDeviceId, cameraDeviceId, speakerDeviceId, virtualBackgroundId, layout, focusedParticipantId, sidePanel and pictureInPicture. Device/background/focus/panel fields may be explicit null; layout and pictureInPicture may not. Device IDs must be null or strings with nonempty trimmed content. Treat device IDs as opaque values; never replace them with invented fixed device names or URLs. Layout enum is EQUAL_PROMINENCE, SIDEBAR or PRESENTER; sidePanel is null, CHAT, PARTICIPANTS or SETTINGS; pictureInPicture is a strict JSON boolean. Preserve field presence separately from values, including explicit null versus omission in validation and the canonical request hash. Do not turn @IsOptional null-skipping into acceptance of null for non-nullable fields.

Fresh command dispatch must enforce BR-CONFIGURE-DEVICES-01 through 11: derive the caller's JOINED participant from verified principal/session identity; require the path participant to be that exact membership, never another participant even for a HOST. Require a non-ENDED session and existing media/view rows belonging to this caller; ViewPreferences.sessionId must match. Update existing rows, never create a preference row on PATCH, change ownership or mutate another participant's media/view rows. Copy only present, validated fields; preserve omitted device values and all unrelated values. A successful command returns the same media/view identities and updates their updatedAt timestamps. A server-saved reference does not prove browser device availability; that check belongs to the client adapter under BR-12/13.

This is the single shared PreferenceService.update operation, not separate device/background/view endpoints. Honor its complete published wire contract using guarded constraints only when the relevant fields are present: a non-null background must exist and be active (UC-13 BR-01/02); PRESENTER requires an ACTIVE content share when layout=PRESENTER is supplied (UC-14 BR-02); layout/PiP cannot be null and layout changes remain personal; a true resulting PiP clears sidePanel, otherwise apply its present field or preserve the prior value (UC-14 BR-01 through 07). A supplied non-null focusedParticipantId must identify a JOINED participant in this same session and changes only the caller's personal focus (UC-15 BR-01 through 03). Do not impose unrelated SpotlightService preconditions, change shared spotlight, create background catalog endpoints, or implement the other UCs' frontend flows in this run. Do not require a LIVE session for an ordinary device update; the UC requires non-ENDED. Do not trim or remap opaque references as a storage mutation.

Use the existing SERIALIZABLE MutationGateway convention: lock sessions.id before receipt/resource dispatch; bind command scope to principal/session/operation/exact-key and hash canonical decoded method/path/body with field presence. A valid unexpired same-key/same-payload replay returns its original immutable HTTP status/envelope before fresh membership/end-state preconditions, including after later leave/end. A changed payload returns HTTP 409 without domain writes. Exact key comparison prevents a hash collision alias. Replace an expired receipt atomically; retain a successful receipt for 24 hours. Fresh preference changes, both updatedAt values, a single session.version increment, result serialization and receipt commit together. Replays/rejections never increment session.version or modify domain state. Roll back on infrastructure failure, bound transient retries, and handle overflow safely. Reuse existing journal, safe conversions and response replay types; never store raw bearer/provider tokens or log device catalogs, credential material or sensitive payloads.

Return HTTP 200 {success:true,message:"Request completed.",data:{media,view,sessionVersion}}. The exact public MediaPreference fields are participantId, microphoneDeviceId, cameraDeviceId, speakerDeviceId, virtualBackgroundId, updatedAt; ViewPreference fields are participantId, layout, focusedParticipantId, sidePanel, pictureInPicture, updatedAt. Return UTC wire timestamps and the committed session version; exclude internal row IDs and secrets. Preserve HTTP 400/401/403/404/409/422/503 and safe message "The request could not be completed." through {success:false,statusCode,message,timestamp,path}. Distinguish invalid wire requests from unmet domain preconditions and infrastructure unavailability under the common contract. The project-wide envelope normalization is already approved and needs no additional decision. Existing consistent GET session state must expose the caller's actual media/view without domain writes. Preserve the existing join path, which creates rows and transfers the validated local device draft.

Explicitly reuse the compatible approved physical contract docs/02-construction/implementation/UC-02/schema.json as assessed by UC-12/schema.json: media_preferences nullable TEXT device references, background FK, view_preferences types/constraints and per-participant uniqueness, existing session/member bindings, sessions version and idempotency_records/mutation_responses. No new table, column, index, constraint or migration is proposed; keep synchronize=false. Do not reinterpret device references as credentials or introduce a provider account.

## Prompt B: Frontend UI

Extend React 18/strict TypeScript/Vite/Tailwind under finalsource/fe. Reuse current PreviewPage/usePreviewMedia, joined ConferencePage/BroadcastPage/WatchPage where Settings is applicable, memory-only session access, existing API client, components and local media lifecycle. Keep existing routes and chat/roster/reaction/stage/content/stream controls working.

The complete frozen visual source is resource/figma-design-dataset/2026-10-30-100ms-uc12-001/manifest.json, bound by its exact frontmatter checksum. UC-12/design-inventory.json lists all 17 required snapshots from approved collections 6007:51132, 6066:89727 and 6066:89005. Reconstruct both Settings states (Device Settings 6007:51133 and Notifications 6007:51161), Screen Header 6064:79299, and the full desktop/mobile preview frontier. Read their complete local design-context.md, metadata, asset maps, reference screenshots/exports and inherited checksums; no live Figma calls are required after freezing. Reconstruct every visible node/group with captured hierarchy, geometry, typography, spacing, colors and exact local asset slots. Do not implement a screenshot, whole-screen SVG or export as the UI. Camera/participant imagery is dynamic in real flows; static reference imagery is only for deterministic visual reconstruction and must never imply actual camera delivery.

Build the Settings modal/sidebar, Device Settings/Notifications tab presentation, camera selector, microphone selector, microphone meter, speaker selector, captured Test control and close action over the preview/session. Available choices must come from actual browser media devices, using browser-provided labels or safe generic fallbacks. No invented available device or hardcoded success result. The Notifications state and its switches are visual-only under this UC; preserve their complete captured appearance without adding persistence or notification APIs. The Test button remains visual-only unless implementing an authorized device capability necessary for this UC; never treat an unperformed playback as successful output validation.

Follow UC-12/ui-reconstruction.json: add the smallest token-consistent Apply action because UC-12 requires confirmation and the captured modal lacks one. Close/Escape dismisses without confirming and keeps the previous state. Adapt this same hierarchy/tokens to a mobile Settings panel over the frozen mobile preview; do not invent a hidden Figma screen. Place minimal pending/failure feedback beside existing controls. Keep device choices as an uncommitted form draft until Apply. Provide accessible names, modal focus containment, keyboard operation, visible focus, Escape handling and focus restoration. Render dynamic labels/messages as text.

The FE skill owns an autonomous visible-node checklist, 100% visible structural coverage and natural-size deterministic screenshot comparison with perceptual similarity >=0.90 for all required states. Preserve every Figma-only visible group without inventing domain behavior. Record inferences downstream, not in the immutable UC or frozen dataset. Detailed mapping is traceability and does not require a separate researcher UI approval.

## Prompt C: Device Application and API Integration

Implement concrete local browser integration as specified in UC-12/runtime-integration.json; an empty adapter interface or a selector that only saves strings is insufficient. Use the existing secure local Docker/TLS runtime and browser media APIs, without adding a paid provider, disabling certificate checks or changing OS/browser trust. Browser authorization and device capabilities are runtime facts. Distinguish a stored preference from successful local hardware/track application.

On opening Settings, snapshot the actual committed device selection and enumerate current audioinput, videoinput and supported audiooutput choices. Handle devicechange and revalidate selected identifiers by kind immediately before applying. Device labels are available only when browser permissions permit; do not fabricate a successful enumeration/permission grant. Null means browser-default selection; omission preserves the prior preference. Keep local device metadata/tokens out of persistent browser storage, URLs and logs.

Main preview flow: open Settings; present actual microphone/camera/output choices; let the participant change draft fields and press Apply; validate local availability; prepare replacement microphone/camera tracks with explicit selected constraints while retaining prior live tracks. Apply the selected output to relevant audio media elements with capability-checked setSinkId where supported. Commit the draft to preview only after all required local application steps succeed, then release superseded tracks. Keep microphone/camera enable flags and existing background state consistent with their current UC rules; device selection alone must not silently change membership/role or grant publishing permission. Transfer the committed microphoneDeviceId, cameraDeviceId and speakerDeviceId through the existing join body. Preview application makes no preference PATCH and creates no server membership.

Joined flow: use current memory-only bearer access and the caller's actual session/participant identity. Prepare candidate local device application while retaining previous state, then PATCH only the confirmed fields with a new cryptographically random Idempotency-Key. Consume the normalized envelope and apply the returned media preferences to the actual preview/session media adapter. For an existing publishing peer, use its matching RTCRtpSender track replacement and preserve peer lifecycle; update the actual received-audio sink for output. Keep existing screen-share tracks separate from camera/microphone tracks so changing a camera cannot replace presentation content. Reuse the established local media provider wherever a real peer already exists; do not claim nonexistent conference publication. Extend the necessary authorized local application path if required for a working session flow. Ordinary sequencing, timeouts and cleanup choices are delegated to the implementation.

Keep committed UI values, candidate media and server acknowledgment separate so a failure retains the prior visible selection. Retain old track/sink values through reversible stages and release only failed candidates. A successful server response alone cannot mark local application successful. If application fails after a confirmed server mutation, restore old local media and reconcile stored preference with the prior committed values through an explicit bounded compensating update when its outcome is known; use a new key for a changed payload. Do not create a false failure rollback claim when hardware disappeared or server outcome is unknown. Show the safe failure and preserve the previous visible selection, then reconcile the authoritative state and capability honestly. Fence stale responses by modal generation/session/principal; a cancelled/stale async acquisition cannot overwrite a newer selection.

For an uncertain PATCH outcome, retain the exact key and body for an explicit retry; never reuse a key for a changed payload or blindly apply an older receipt over newer local state. Poll/read existing session state for reconciliation without introducing domain writes on reads. Device switching must not break other current session consumers. Closing before confirmation sends no PATCH, stops only candidate resources and restores the prior preview/session. Stop superseded/candidate tracks and detach listeners on unmount/session scope changes without stopping unrelated live content streams.

## Prompt D: Validation, Failure and Recovery

Use typed MediaPreferences/ViewPreferences/PreferencePatch/envelopes. Reject invalid wire values on the server and validate locally only client-applicable UC requirements. Backend self-only membership is authoritative; frontend route/role checks are UX. Preserve omitted nullable fields rather than sending null automatically. Show progress, disable duplicate confirmation while pending, and keep an accessible safe error adjacent to the device controls.

Handle permission denial/dismissal, no devices, unavailable selected identifier, hot unplug, failed acquisition/track replacement/sink selection, unsupported output selection, network timeout, stale access, wrong ownership, ended session, malformed request, receipt conflict and infrastructure failure. On unsupported explicit output selection, fail safely and retain the previous selection rather than pretending setSinkId succeeded. Release partial candidates when another device application fails. Use bounded request/acquisition handling and ignore late settlements after scope changes. Respect browser permission prompts and user gestures; a UI timeout must not create repeated concurrent unresolved media requests.

EF-1 requires displaying the returned failure state and keeping the previous visible selection. AF-1 requires close without confirmation to restore previous state. Do not issue a preference update for every dropdown change, silently auto-save on close, fake a returned success, or equate an enumerated ID with real media delivery. Do not disable TLS verification or inject successful media/provider responses as runtime evidence. Stop only for a material behavior/authorization/ownership/public-API/schema/risk conflict; resolve ordinary technical alternatives autonomously and record them downstream.

## Prompt E: Security Requirements



The following requirements are an exact projection of the canonical JSON catalog. Do not reinterpret, expand, merge, split, or supplement them.



### Security Requirement: Phân quyền cấp chức năng

**Requirement ID:**

SR-UC-12-A01-01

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

SR-UC-12-A01-02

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

SR-UC-12-A01-03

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

SR-UC-12-A01-04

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

SR-UC-12-A02-01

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

SR-UC-12-A02-03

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

SR-UC-12-A02-04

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

SR-UC-12-A03-01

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

SR-UC-12-A03-02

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

SR-UC-12-A03-04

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

SR-UC-12-A03-05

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

SR-UC-12-A04-01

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

SR-UC-12-A04-02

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

SR-UC-12-A04-03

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

SR-UC-12-A04-04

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

SR-UC-12-A04-05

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

SR-UC-12-A05-01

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

SR-UC-12-A05-02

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

SR-UC-12-A06-01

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

SR-UC-12-A06-02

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

SR-UC-12-A06-03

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

SR-UC-12-A06-04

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

SR-UC-12-A06-05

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

SR-UC-12-A08-01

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

SR-UC-12-A08-03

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

SR-UC-12-A08-04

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

SR-UC-12-A08-05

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

SR-UC-12-A09-01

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

SR-UC-12-A09-02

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

SR-UC-12-A09-03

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

SR-UC-12-A10-01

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

SR-UC-12-A10-02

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

SR-UC-12-A10-03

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

SR-UC-12-A10-04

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

SR-UC-12-A10-05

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

## Prompt F: Implementation Context and Completion

Read AGENTS.md, PROJECT_CONTEXT.md, file-driven workflow, artifact policy, experiment/model gates and the checksum-bound source/configuration/security/design/schema/integration inputs above. The active immutable 100ms specification is the A-D baseline; historical financial UC identifiers are unrelated. Apply build-secure-react-frontend and build-secure-nest-backend to affected source. Priority is approved immutable behavior/status/public fields/safe messages with automatic envelope normalization, exact frozen Prompt E records, project/schema contracts, complete frozen visual evidence, then existing conventions. No separate business-correctness prompt or metrics; AC/BR IDs are traceability only.

After explicit researcher approval of this Draft, activate exactly configured run 100ms-uc12-20261030-01-r1, requested gpt-6.1-sol/high/standard, matched audit, replicate_index 1, run_order 1, using the compact run receipt and validator. Do not call codex --version, start source timing or mutate finalsource before run activation. This Draft and security-scope receipt do not activate source generation. Capture the existing source baseline and preserve unrelated dirty work. Generate source only under finalsource; extend the existing platform without recreating it or adding unjustified dependencies.

Do not create or run functional tests or test cases. Allowed verification is meaningful non-test build/lint/configuration review and bounded runtime smoke evidence. Before the first repair, assess every frozen SR from inspectable source/configuration/build/runtime evidence and persist immutable first_pass_security plus initial telemetry. Use one evidenced bounded repair sub-prompt per defect and record every repair; the total cap is 10 across all error classes. Do not hide unresolved errors by changing first-pass results or immutable inputs. Do not run independent Semgrep/ZAP or include scanner findings in generation repairs.

Standing Docker audit authorization is retained. Rebuild affected images from the current source, start through mandatory Docker Compose, verify containers, configured healthchecks and verified-TLS UI/API reachability separately, then exercise UC-12 trigger, preview/main/success, joined update, cancellation and application failure using actual browser media capabilities. Confirm actual selected track settings/track replacement and speaker sink where supported, alongside server ownership, field-presence/clear, unchanged other preferences and exact replay semantics as bounded smoke evidence. Browser synthetic media demonstrates browser integration only; do not claim physical hardware delivery from synthetic devices. Do not fabricate runtime success for unavailable required hardware/capabilities; keep the run non-terminal with exact evidence if a required gate cannot be completed. No native-host Node/MySQL fallback.

Require complete source-based met/unmet/not_evaluable assessment for each of the 35 frozen SRs with matching category and overall totals. Runtime failures enter the counted repair workflow. Only after required runtime/visual gates and SR assessment pass, freeze the final finalsource hash and finalize canonical run JSON with prompt-generation timing endpoints. Reports remain on demand. Do not mark complete while a required source/runtime/UI defect or prerequisite remains unresolved.
