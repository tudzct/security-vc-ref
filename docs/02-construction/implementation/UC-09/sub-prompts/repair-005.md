# repair-005

Category: ui. Trigger: ui_review. Fingerprint: captured-heading-baseline-111970.
Parent: docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md.
Before source: sha256:953a0a7e079795a03d00b952b965e9e2feecf0e605a66f80f372cc3b4cc35af2
Start: 2026-10-29T20:21:26.431+07:00 / 1793280086431
Model: confirmed gpt-6.1-sol/high/standard; effective runtime telemetry unavailable.

Evidence: docs/03-audit/UC-09/visual-comparison.json, current natural-viewport screenshots, frozen design contexts/native export.

Objective: Match the observed one-pixel text baseline difference in Screen Header6066:111970. Frozen reference high-intensity glyph pixels occupy y7..29, current Chrome capture y6..28 with identical x25..274. Shift this captured title down1px in its component; preserve text, font, dimensions and all other frames. The current full-frame SSIM is0.845; compare unchanged full reference.

Preserve approved behavior, source input, public API, authorization and schema; no dependencies, rule suppression or tests. Correct only this evidenced cause. Rebuild frontend and compare affected natural viewports at the fixed >=0.90 SSIM threshold without registration, masks or reference modification. Append dedicated timing/evidence to canonical run and preserve immutable first-pass source/security.
