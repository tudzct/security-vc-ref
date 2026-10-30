# Bug-fixing Sub-prompt — repair-007

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: technical / lint.
Error fingerprint: recording-client-effect-ref-cleanup.
Source revision before repair: sha256:a96b3a6782e5d76d9fa23262fea965961e24f6023af9aa86a42f1790b1a64688.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:03:03.639+07:00 / 1793376183640.

## Objective and evidence

Docker frontend strict ESLint reports RecordingControls.tsx exhaustive-deps cleanup warning: epoch.current can change by cleanup execution. Capture this effect generation ticket and invalidate that ticket on cleanup.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
