# repair-003

Category: ui. Trigger: ui_review. Fingerprint: figma-strokes-consume-layout.
Parent: docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md.
Before source: sha256:761060e03f4bc365089193e5638931e9d7f9bed146e58ccde7511dfcff0662f5
Start: 2026-10-29T20:13:44.405+07:00 / 1793279624406
Model: confirmed gpt-6.1-sol/high/standard; effective runtime telemetry unavailable.

Evidence: docs/03-audit/UC-09/visual-comparison.json, current natural-viewport screenshots, frozen design contexts/native export.

Objective: Restore Figma inset stroke geometry. Native export of6012:54087 places Host rectangle at y260..364 and Guest at380..596; current CSS borders add layout height to every nested auto-sized row/button, visibly accumulating shifts. Render one-pixel snapshot strokes as absolute non-consuming overlays, preserving original side widths, colors, style and radius. Scope this conversion to existing frozen snapshot wrappers; do not alter working API/state.

Preserve approved behavior, source input, public API, authorization and schema; no dependencies, rule suppression or tests. Correct only this evidenced cause. Rebuild frontend and compare affected natural viewports at the fixed >=0.90 SSIM threshold without registration, masks or reference modification. Append dedicated timing/evidence to canonical run and preserve immutable first-pass source/security.
