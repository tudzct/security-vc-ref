# repair-003 — UC-12 bounded repair

## Run context

Parent: docs/02-construction/coding-prompts/UC-12-security-coding-prompt.md
Run: 100ms-uc12-20261030-01-r1
Category / trigger: ui / ui_review
Requested model: gpt-6.1-sol / high / standard. Effective snapshot/effort and token telemetry unavailable.
Source before: sha256:fd39fcb12e76fbc091cd3d9fc23a431b41c4b11a80853bd3f83b2e30e3a938f8
Fingerprint: uc12-raw-figma-tailwind-compatibility
Evidence: docs/03-audit/UC-12/ui-comparison.json: 5/17 snapshots below0.90; retained header screenshots show serif fallback, desktop preview shows 270px rather than captured360px camera tile; raw rotate-30/60/120/150 utilities are unsupported by Tailwind3
Automatic start: 2026-10-30T03:55:40.592+07:00 / 1793307340592

## Objective

Convert captured Inter family names and rotation utilities to compatible existing-font/Tailwind3 syntax in only UC-12 generated frames, and restore captured desktop preview tile height in those two reference frames. Rebuild Docker and repeat the 17-frame comparison without changing frozen design inputs.

## Boundaries

Apply the smallest correction for this evidenced defect. Preserve approved API, ownership, schema, business behavior, security controls and unrelated source. Do not create or run tests/test cases. Re-run only relevant non-test checks; capture end timing and append repair telemetry before reassessment.
