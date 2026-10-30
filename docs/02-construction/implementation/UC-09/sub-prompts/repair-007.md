# repair-007

Category: ui. Trigger: ui_review. Fingerprint: shadow-note-export-effect-bounds.
Parent: docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md.
Before source: sha256:201b7bdd53368d6ab8c303985ba3be054cae204332d44ccc8d4f2cfab012a3ce
Start: 2026-10-29T20:24:37.008+07:00 / 1793280277008
Model: confirmed gpt-6.1-sol/high/standard; effective runtime telemetry unavailable.

Evidence: docs/03-audit/UC-09/visual-comparison.json, current natural-viewport screenshots, frozen design contexts/native export.

Objective: Restore the native shadow-effect canvas for notes6012:53780 and6012:53784. effect-bounds-review.json proves frame352px with20px extra export shadow bounds and origin10,6. Render the natural frame inside that canvas and capture at the frozen PNG effect dimensions; no scaling, masking, registration, screenshot background or reference editing. Preserve frame content, source dimensions and functionality.

Preserve approved behavior, source input, public API, authorization and schema; no dependencies, rule suppression or tests. Correct only this evidenced cause. Rebuild frontend and compare affected natural viewports at the fixed >=0.90 SSIM threshold without registration, masks or reference modification. Append dedicated timing/evidence to canonical run and preserve immutable first-pass source/security.
