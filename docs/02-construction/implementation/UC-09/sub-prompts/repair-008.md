# repair-008

Category: ui. Trigger: ui_review. Fingerprint: native-composer-resize-affordance.
Parent: docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md.
Before source: sha256:0b2206b1477ad2a51f8cc1878c45c9ffe5f3444e1089dea0e7210eb13ad8179e
Start: 2026-10-29T20:25:56.768+07:00 / 1793280356769
Model: confirmed gpt-6.1-sol/high/standard; effective runtime telemetry unavailable.

Evidence: docs/03-audit/UC-09/visual-comparison.json, current natural-viewport screenshots, frozen design contexts/native export.

Objective: Remove the native vertical textarea resize grip visible in flow/conference-mobile-created.png, which is absent from the frozen message composer6012:54031. Keep the editable textarea and text scrolling, draft semantics and Send behavior; use resize:none instead of vertical. This is only a working-composer visual correction, not a change to transport or validation. Rebuild and rerun FE lint plus a real mobile chat flow.

Preserve approved behavior, source input, public API, authorization and schema; no dependencies, rule suppression or tests. Correct only this evidenced cause. Rebuild frontend and compare affected natural viewports at the fixed >=0.90 SSIM threshold without registration, masks or reference modification. Append dedicated timing/evidence to canonical run and preserve immutable first-pass source/security.
