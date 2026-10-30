# repair-006

Category: ui. Trigger: ui_review. Fingerprint: captured-highlight-stroke-flex-basis.
Parent: docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md.
Before source: sha256:7c3fac8269b5e9e8ca1ff6228d7ddd06ab30ba3fc06cea3b20230c7f7ddf08ba
Start: 2026-10-29T20:23:21.757+07:00 / 1793280201757
Model: confirmed gpt-6.1-sol/high/standard; effective runtime telemetry unavailable.

Evidence: docs/03-audit/UC-09/visual-comparison.json, current natural-viewport screenshots, frozen design contexts/native export.

Objective: Correct the four-pixel highlight on the Video Tile in desktop6007:57892. The generated real border adds8px to the flex item base, giving unequal two-peer widths724/716 instead of the captured720/720 and a taller highlighted tile; existing non-consuming correction covers Tile/01 but misses this Video Tile. Draw its4px highlight as an inset overlay, restore image inset0 and8px name/menu offsets. Scope to this captured frame and preserve all behavior.

Preserve approved behavior, source input, public API, authorization and schema; no dependencies, rule suppression or tests. Correct only this evidenced cause. Rebuild frontend and compare affected natural viewports at the fixed >=0.90 SSIM threshold without registration, masks or reference modification. Append dedicated timing/evidence to canonical run and preserve immutable first-pass source/security.
