# Bug-fixing Sub-prompt — repair-004

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: security / security_review.
Error fingerprint: recording-internal-provider-ip-denied.
Source revision before repair: sha256:7e55174dee91358cd990a46b0ec13606f779ec91bf200a3763cccd2fbbbbae3e.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:01:29.629+07:00 / 1793376089630.

## Objective and evidence

main.ts restricts every /api/internal path to media-provider 172.31.203.10, so provider-adapter cannot read authenticated recording state and required completion is unreachable (SEC-A06-02). Pin adapter IP .11 and permit only its recording-state route, retaining service-token verification and all other denials.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
