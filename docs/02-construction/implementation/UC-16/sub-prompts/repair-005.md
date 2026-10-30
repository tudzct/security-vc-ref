# Bug-fixing Sub-prompt — repair-005

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: security / security_review.
Error fingerprint: recording-provider-error-pending-forever.
Source revision before repair: sha256:07657411916704541f969287cbcf186e2fc196937230b9e73ad669d25e384694.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:01:30.318+07:00 / 1793376090318.

## Objective and evidence

RecordingWorker catches provider transport errors and continues forever, leaving STARTING pending beyond the 45-second deadline (SEC-A10-02). Convert bounded observation unavailability to failed completion after deadline, while retaining exact row/session/version locking and no fabricated success.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
