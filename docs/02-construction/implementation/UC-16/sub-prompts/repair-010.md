# Bug-fixing Sub-prompt — repair-010

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: technical / runtime.
Error fingerprint: recording-provider-recordpath-missing-path.
Source revision before repair: sha256:73a7015bb97306c61d60c7d04598cac4ed5f35e8f56eda7eb2183a543e411b04.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:11:04.610+07:00 / 1793376664610.

## Objective and evidence

Runtime MediaMTX1.21.3 rejects every requested recording path: recordPath must contain %path. The current template uses only recordingId/time, causing signed observer requests to fail and no captured segments. Include required %path and inspect only the exact corresponding nested session/recording directory for encoded bytes; no broad path scan or media substitution.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
