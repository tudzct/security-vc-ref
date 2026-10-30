# Bug-fixing Sub-prompt — repair-009

## Run context

UC-16 / 100ms-uc16-20261030-01-r1; approved parent docs/02-construction/coding-prompts/UC-16-security-coding-prompt.md.
Category / trigger: flow / runtime.
Error fingerprint: recording-current-tab-capture-hint.
Source revision before repair: sha256:d3e6a116bc63b2e80a51743f0108636ce61cfb291941a98357498c6caf9e3def.
Requested model: {"requested_label": "Sol 6.1 High", "requested_model_id": "gpt-6.1-sol", "requested_reasoning_effort": "high", "requested_reasoning_mode": "standard", "effective_model_id": null, "effective_snapshot": null, "effective_reasoning_effort": null, "effective_unavailable_reason": "No runner effective-model/snapshot/effort telemetry exposed.", "codex_client_version": "codex-cli 0.166.0-alpha.5.1"}.
Dedicated timing: system_timestamp_delta; 2026-10-30T23:09:01.464+07:00 / 1793376541464.

## Objective and evidence

Visible HOST confirmation/cancel passes, but approved START browser journey fails before any recording row; actual browser capability read succeeds with live audio/video displaySurface=browser when preferCurrentTab:true and document focused. Add the current-tab capture hint to the existing explicit user confirmation; do not synthesize media or bypass certificate/permission checks.

## Mandatory boundaries

Fix only this evidenced defect in the approved UC. Preserve schema, application-user authorization, public API and unrelated work. No tests/test cases, unsafe fallback or fabricated evidence. Use affected React/Nest skills and retain independent first-pass assessments.

## Required completion

Capture end timestamp after permitted evidence, append one repair with files, revisions and status, reassess affected SRs only and calculate/check persisted metrics. Unknown telemetry remains null with reason.
