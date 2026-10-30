# repair-004

Category: ui. Trigger: ui_review. Fingerprint: captured-header-explicit-linebreaks.
Parent: docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md.
Before source: sha256:156334b69473a26122365e75f9c505945111af4c31a91c95e150867431cd9d60
Start: 2026-10-29T20:20:10.983+07:00 / 1793280010983
Model: confirmed gpt-6.1-sol/high/standard; effective runtime telemetry unavailable.

Evidence: docs/03-audit/UC-09/visual-comparison.json, current natural-viewport screenshots, frozen design contexts/native export.

Objective: Preserve the explicit description line breaks in captured Screen Header6066:111719. Current DOM text has newline characters but white-space normal collapses them, giving three description lines rather than the reference four. Use pre-line on this captured paragraph only, keeping wording and natural width unchanged. Separate baseline/stroke/effect defects remain outside this invocation.

Preserve approved behavior, source input, public API, authorization and schema; no dependencies, rule suppression or tests. Correct only this evidenced cause. Rebuild frontend and compare affected natural viewports at the fixed >=0.90 SSIM threshold without registration, masks or reference modification. Append dedicated timing/evidence to canonical run and preserve immutable first-pass source/security.
