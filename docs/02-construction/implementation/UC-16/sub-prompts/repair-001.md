# Bug-fixing Sub-prompt — repair-001

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: security / security_review.
Error fingerprint: recording-tls-cipher-policy.
Source revision before repair: sha256:242b347f73687c194d092187745bb22b30b31182b15409be2f7b0f17c6171083.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:00:29.741+07:00 / 1793376029742.

## Objective and evidence

New recording.mjs TLS client omits approved TLS cipher allowlist (first-pass SEC-A04-02). Copy the existing approved adapter policy into its HTTPS requests; keep CA verification.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
