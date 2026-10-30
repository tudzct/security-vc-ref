# Bug-fixing Sub-prompt — repair-003

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: security / security_review.
Error fingerprint: recording-resource-bounds-undocumented.
Source revision before repair: sha256:2531cbbad2a0fea1fc704f19ecf8221a146cbc96cdaefc784598856ac2834d8a.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:01:28.832+07:00 / 1793376088833.

## Objective and evidence

First-pass recording integration has no enforced bounded media storage and lacks per-user/application limits documentation (SEC-A06-01/A10-05). Bound the private local research capture buffer without deleting existing data; document the actual command/worker/provider budgets.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
