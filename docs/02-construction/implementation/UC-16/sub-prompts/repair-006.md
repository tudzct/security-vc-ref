# Bug-fixing Sub-prompt — repair-006

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: technical / lint.
Error fingerprint: recording-worker-reject-unknown.
Source revision before repair: sha256:e3dfce3019f1ee8e02c92da9ae03f500bb054e3ca7930220930b12fb66e972e8.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:02:58.768+07:00 / 1793376178769.

## Objective and evidence

Docker backend ESLint reports recording-worker.ts 23:890 prefer-promise-reject-errors: caught unknown value passed to reject. Normalize this boundary failure to an Error without changing error exposure or workflow.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
